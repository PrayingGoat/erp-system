const BaseController = require('./BaseController');
const { SalesOrder, SalesOrderLine, Article, Customer, User, sequelize } = require('../models');
const logger = require('../config/logger');

class SalesOrderController extends BaseController {
    constructor() {
        super(SalesOrder, 'SalesOrder');
    }

    /**
     * Create Sales Order with Stock Reservation and Discount Validation
     */
    async create(req, res) {
        const t = await sequelize.transaction();

        try {
            if (!sequelize) throw new Error('Sequelize instance is undefined in SalesOrderController'); // Safety check

            console.log('Incoming Sales Order Payload:', JSON.stringify(req.body, null, 2));

            const { lines, discountPercentage, ...orderData } = req.body;
            const StockReservationService = require('../services/StockReservationService');
            const DiscountService = require('../services/DiscountService');

            // Auto-generate Code
            if (!orderData.code) {
                orderData.code = `CMD-${Date.now()}`;
            }

            orderData.salespersonId = req.user.id;

            // Auto-populate siteId if missing
            if (!orderData.siteId && req.user.siteId) {
                orderData.siteId = req.user.siteId;
            } else if (!orderData.siteId) {
                const defaultSite = await sequelize.query('SELECT id FROM sites LIMIT 1', { type: sequelize.QueryTypes.SELECT, transaction: t });
                if (defaultSite[0]) orderData.siteId = defaultSite[0].id;
            }

            // Auto-populate currencyId if missing
            if (!orderData.currencyId) {
                const defaultCurrency = await sequelize.query('SELECT id FROM currencies LIMIT 1', { type: sequelize.QueryTypes.SELECT, transaction: t });
                if (defaultCurrency[0]) orderData.currencyId = defaultCurrency[0].id;
            }

            // Calculate totals
            let subtotal = 0;

            // STEP 1: Validate lines before creating order
            if (!lines || lines.length === 0) {
                throw new Error('La commande doit contenir au moins une ligne');
            }

            for (const line of lines) {
                // Safe parsing
                line.quantity = parseFloat(line.quantity);
                line.unitPrice = parseFloat(line.unitPrice);

                if (isNaN(line.quantity) || isNaN(line.unitPrice)) {
                    throw new Error('Quantité ou prix invalide dans les lignes de commande');
                }

                subtotal += line.quantity * line.unitPrice;
            }

            // STEP 2: VALIDATE DISCOUNT (CDC - Remises plafonnées)
            let discountAmount = 0;
            let requiresDiscountApproval = false;

            if (discountPercentage && discountPercentage > 0) {
                const discountValidation = await DiscountService.validateDiscount(
                    req.user.id,
                    discountPercentage,
                    subtotal
                );

                if (!discountValidation.allowed && !discountValidation.requiresApproval) {
                    // Remise refusée
                    throw new Error(discountValidation.reason);
                }

                if (discountValidation.requiresApproval) {
                    // Remise nécessite approbation
                    requiresDiscountApproval = true;
                    logger.warn(`Exceptional discount requested: ${discountPercentage}% by user ${req.user.id} (ceiling: ${discountValidation.ceiling}%)`);
                }

                discountAmount = DiscountService.calculateDiscountAmount(subtotal, discountPercentage);
            }

            // STEP 3: CHECK STOCK AVAILABILITY
            if (lines && lines.length > 0) {
                for (const line of lines) {
                    const warehouseId = orderData.warehouseId || line.warehouseId;
                    if (!warehouseId) {
                        throw new Error('warehouseId requis pour vérifier le stock');
                    }

                    const check = await StockReservationService.checkAvailability(
                        line.articleId,
                        line.quantity,
                        warehouseId
                    );

                    if (!check.available) {
                        throw new Error(`Stock insuffisant: ${check.reason}`);
                    }
                }
            }

            // STEP 4: Create Header
            const salesOrder = await SalesOrder.create({
                ...orderData,
                subtotalAmount: subtotal,
                discountPercentage: discountPercentage || 0,
                discountAmount,
                totalAmount: subtotal - discountAmount, // + tax eventually
                status: requiresDiscountApproval ? 'pending_discount_approval' : 'draft'
            }, { transaction: t });

            // STEP 5: Create Lines
            if (lines && lines.length > 0) {
                // Fetch articles to get descriptions
                const articleIds = lines.map(l => l.articleId).filter(id => !!id);
                const articles = await Article.findAll({
                    where: { id: articleIds },
                    transaction: t
                });
                const articleMap = articles.reduce((acc, art) => {
                    acc[art.id] = art;
                    return acc;
                }, {});

                const linesToCreate = lines.map(line => {
                    const article = articleMap[line.articleId];
                    const lineTotal = line.quantity * line.unitPrice;

                    return {
                        ...line,
                        orderId: salesOrder.id,
                        description: line.description || article?.name || 'Produit',
                        totalPriceNet: lineTotal
                    };
                });

                const createdLines = await SalesOrderLine.bulkCreate(linesToCreate, {
                    transaction: t,
                    returning: true
                });

                // STEP 6: RESERVE STOCK (only if discount approved or not required)
                if (!requiresDiscountApproval) {
                    await StockReservationService.reserveForSalesOrder(salesOrder.id, createdLines, t);

                    // If reserved successfully, auto-confirm
                    await salesOrder.update({ status: 'confirmed' }, { transaction: t });
                }
            } else if (!requiresDiscountApproval) {
                // Should not happen as we check lines.length > 0 at Step 1, but for safety:
                await salesOrder.update({ status: 'confirmed' }, { transaction: t });
            }

            // STEP 7: Log exceptional discount if needed
            if (requiresDiscountApproval) {
                await DiscountService.logExceptionalDiscount(
                    salesOrder.id,
                    req.user.id,
                    discountPercentage,
                    discountAmount
                );
            }

            await t.commit();

            const message = requiresDiscountApproval
                ? `Commande créée - En attente d'approbation remise (${discountPercentage}%)`
                : 'Commande créée et stock réservé avec succès';

            logger.info(`Sales Order Created: ${salesOrder.code} - Discount: ${discountPercentage}%, Requires Approval: ${requiresDiscountApproval}`);

            res.status(201).json({
                success: true,
                message,
                requiresDiscountApproval,
                data: salesOrder
            });

        } catch (error) {
            await t.rollback();
            console.error('Error creating Sales Order:', error);
            res.status(400).json({ success: false, message: error.message, stack: error.stack });
        }
    }

    /**
     * Get All Sales Orders
     */
    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;

            // Build filter query from ABAC and search params
            const whereClause = { ...req.filterQuery };
            if (req.query.status) whereClause.status = req.query.status;

            const { rows, count } = await SalesOrder.findAndCountAll({
                where: whereClause,
                limit,
                offset,
                include: [
                    { model: Customer, attributes: ['id', 'name'] },
                    { model: User, as: 'salesperson', attributes: ['id', 'firstName', 'lastName'] }
                ],
                order: [['created_at', 'DESC']]
            });

            res.json({
                success: true,
                data: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    totalPages: Math.ceil(count / limit)
                }
            });
        } catch (error) {
            logger.error('Error fetching sales orders:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Get Order Details
     */
    async getById(req, res) {
        try {
            const order = await SalesOrder.findByPk(req.params.id, {
                include: [
                    { model: SalesOrderLine, as: 'lines', include: [Article] },
                    { model: Customer, attributes: ['id', 'name'] },
                    { model: User, as: 'salesperson', attributes: ['id', 'firstName', 'lastName'] }
                ]
            });

            if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
            res.json({ success: true, data: order });
        } catch (error) {
            res.status(500).json({ success: false });
        }
    }

    /**
     * Approve exceptional discount (above ceiling)
     */
    async approveDiscount(req, res) {
        try {
            const { justification } = req.body;
            const DiscountService = require('../services/DiscountService');
            const StockReservationService = require('../services/StockReservationService');

            if (!justification || justification.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Justification obligatoire pour approuver une remise exceptionnelle'
                });
            }

            // Approve discount
            const order = await DiscountService.approveExceptionalDiscount(
                req.params.id,
                req.user.id,
                justification
            );

            // Reserve stock now that discount is approved
            const orderWithLines = await SalesOrder.findByPk(order.id, {
                include: [{ model: SalesOrderLine, as: 'lines' }]
            });

            const reservationLines = orderWithLines.lines.map(line => ({
                articleId: line.articleId,
                quantity: line.quantity,
                warehouseId: orderWithLines.warehouseId
            }));

            await StockReservationService.reserveForSalesOrder(order.id, reservationLines); // Note: Here we don't have a transaction in the existing code, but reserveForSalesOrder will create one.

            // Update status
            await order.update({ status: 'confirmed' });

            logger.info(`Discount approved for order ${order.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Remise approuvée et commande confirmée',
                data: order
            });

        } catch (error) {
            logger.error('Error approving discount:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Cancel Sales Order
     * Releases any reserved stock
     */
    async cancel(req, res) {
        const t = await sequelize.transaction();
        try {
            const { reason } = req.body;
            const order = await SalesOrder.findByPk(req.params.id, { transaction: t });

            if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

            // Check if status allows cancellation
            if (['shipped', 'delivered', 'invoiced'].includes(order.status)) {
                throw new Error('Impossible d\'annuler une commande déjà expédiée ou facturée');
            }

            if (order.status === 'cancelled') {
                throw new Error('Commande déjà annulée');
            }

            // Release stock if it was reserved (confirmed or pending_discount_approval if we reserved there - wait, currently we only reserve on confirmed)
            // Actually, my code says: // STEP 6: RESERVE STOCK (only if discount approved or not required)
            // So confirmed orders HAVE reservations.
            // Pending discount approval orders DO NOT have reservations yet (based on my previous logic in create).

            if (order.status === 'confirmed' || order.status === 'processing') {
                const StockReservationService = require('../services/StockReservationService');
                await StockReservationService.releaseReservations(order.id, t);
            }

            await order.update({
                status: 'cancelled',
                notes: order.notes ? `${order.notes}\nAnnulation: ${reason || 'Sans raison'}` : `Annulation: ${reason || 'Sans raison'}`
            }, { transaction: t });

            await t.commit();
            logger.info(`Sales Order Cancelled: ${order.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Commande annulée et stock libéré',
                data: order
            });
        } catch (error) {
            await t.rollback();
            logger.error('Error cancelling order:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Reject requested discount
     */
    async rejectDiscount(req, res) {
        try {
            const { reason } = req.body;
            const order = await SalesOrder.findByPk(req.params.id);

            if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

            if (order.status !== 'pending_discount_approval') {
                throw new Error('Cette commande n\'est pas en attente de validation de remise');
            }

            await order.update({
                status: 'cancelled',
                discountJustification: reason || 'Remise refusée'
            });

            logger.info(`Discount rejected for order ${order.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Remise refusée - Commande annulée',
                data: order
            });
        } catch (error) {
            logger.error('Error rejecting discount:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = new SalesOrderController();
