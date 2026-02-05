const BaseController = require('./BaseController');
const { PurchaseOrder, PurchaseOrderLine, PurchaseRequest, PurchaseRequestLine, Article, Supplier, User, sequelize } = require('../models');
const logger = require('../config/logger');

class PurchaseOrderController extends BaseController {
    constructor() {
        super(PurchaseOrder, 'PurchaseOrder');
    }

    /**
     * Create Purchase Order manually or from a Request
     */
    async create(req, res) {
        const t = await sequelize.transaction();

        try {
            const { lines, supplierId, siteId, currencyId, requestId, ...orderData } = req.body;

            // Auto-generate Code
            if (!orderData.code) {
                orderData.code = `BC-${Date.now()}`;
            }

            orderData.supplierId = supplierId;
            orderData.buyerId = req.user.id; // Current user is the buyer

            // Auto-populate siteId if missing
            if (!siteId && req.user.siteId) {
                orderData.siteId = req.user.siteId;
            } else if (siteId) {
                orderData.siteId = siteId;
            } else {
                // Fallback to fetching default site or erroring out gracefully later 
                // For now, let's try to find any site if user has none (dev env)
                const defaultSite = await sequelize.query('SELECT id FROM sites LIMIT 1', { type: sequelize.QueryTypes.SELECT, transaction: t });
                if (defaultSite[0]) orderData.siteId = defaultSite[0].id;
            }

            // Auto-populate currencyId if missing
            if (currencyId) {
                orderData.currencyId = currencyId;
            } else {
                const defaultCurrency = await sequelize.query('SELECT id FROM currencies LIMIT 1', { type: sequelize.QueryTypes.SELECT, transaction: t });
                if (defaultCurrency[0]) orderData.currencyId = defaultCurrency[0].id;
            }
            orderData.buyerId = req.user.id; // Current user is the buyer

            // Calculate totals
            let subtotal = 0;
            let totalTax = 0;

            // 1. Create Header
            const purchaseOrder = await PurchaseOrder.create(orderData, { transaction: t });

            // 2. Create Lines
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
                    subtotal += lineTotal;
                    // Simplified tax calculation (should fetch tax rate)
                    const tax = 0;

                    return {
                        ...line,
                        orderId: purchaseOrder.id,
                        description: line.description || article?.name || 'Article sans description',
                        totalPriceNet: lineTotal
                    };
                });

                await PurchaseOrderLine.bulkCreate(linesToCreate, { transaction: t });
            }

            // 3. Update Order Totals
            await purchaseOrder.update({
                subtotalAmount: subtotal,
                taxAmount: totalTax,
                totalAmount: subtotal + totalTax
            }, { transaction: t });

            // 4. If linked to a Request, update Request status
            if (requestId) {
                const request = await PurchaseRequest.findByPk(requestId, { transaction: t });
                if (request) {
                    await request.update({ status: 'ordered' }, { transaction: t });
                    // Should also link specific lines here ideally
                }
            }

            await t.commit();

            logger.info(`BC Created: ${purchaseOrder.code}`);

            res.status(201).json({
                success: true,
                message: 'Order created successfully',
                data: purchaseOrder
            });

        } catch (error) {
            await t.rollback();
            logger.error('Error creating Order:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Get Order with full details
     */
    async getById(req, res) {
        try {
            const order = await PurchaseOrder.findByPk(req.params.id, {
                include: [
                    { model: PurchaseOrderLine, as: 'lines', include: [Article] },
                    { model: Supplier, attributes: ['id', 'name', 'code'] },
                    { model: User, as: 'buyer', attributes: ['id', 'firstName', 'lastName'] }
                ]
            });

            if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

            res.json({ success: true, data: order });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server Error' });
        }
    }

    /**
     * Approve Purchase Order (uses same thresholds as DA)
     */
    async approve(req, res) {
        try {
            const { comment } = req.body;
            const ApprovalService = require('../services/ApprovalService');

            // Check approval rights
            const canApprove = await ApprovalService.canApprove(
                req.user.id,
                req.params.id,
                'purchase_order'
            );

            if (!canApprove.allowed) {
                logger.warn(`BC approval denied for ${req.params.id}: ${canApprove.reason}`);
                return res.status(403).json({
                    success: false,
                    message: canApprove.reason,
                    requiredLevel: canApprove.level
                });
            }

            // Approve
            const order = await ApprovalService.approve(
                req.user.id,
                req.params.id,
                'purchase_order',
                comment
            );

            // Update status to 'sent' after approval
            await order.update({ status: 'sent' });

            logger.info(`BC Approved: ${order.code} by ${req.user.email} (Level: ${canApprove.level})`);

            res.json({
                success: true,
                message: `Bon de commande approuvé et envoyé (niveau ${canApprove.level})`,
                data: order
            });
        } catch (error) {
            logger.error('BC Approve error:', error);
            res.status(500).json({ success: false, message: error.message || 'Failed to approve order' });
        }
    }

    /**
     * Reject Purchase Order
     */
    async reject(req, res) {
        try {
            const { reason } = req.body;
            const ApprovalService = require('../services/ApprovalService');

            const order = await ApprovalService.reject(
                req.user.id,
                req.params.id,
                'purchase_order',
                reason
            );

            // Update status to cancelled after rejection
            await order.update({ status: 'cancelled' });

            logger.info(`BC Rejected: ${order.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Bon de commande rejeté',
                data: order
            });
        } catch (error) {
            logger.error('BC Reject error:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Submit Purchase Order for Validation
     */
    async submit(req, res) {
        try {
            const order = await PurchaseOrder.findByPk(req.params.id);

            if (!order) {
                return res.status(404).json({ success: false, message: 'Order not found' });
            }

            if (order.status !== 'draft') {
                return res.status(400).json({ success: false, message: 'Seuls les brouillons peuvent être soumis pour validation' });
            }

            await order.update({ status: 'waiting_validation' });

            logger.info(`BC Submitted for validation: ${order.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Bon de commande soumis pour validation DAF/DG',
                data: order
            });
        } catch (error) {
            logger.error('BC Submit error:', error);
            res.status(500).json({ success: false, message: error.message || 'Failed to submit order' });
        }
    }

    /**
     * Validate Purchase Order (DAF/DG Visa)
     */
    async validate(req, res) {
        try {
            const order = await PurchaseOrder.findByPk(req.params.id);

            if (!order) {
                return res.status(404).json({ success: false, message: 'Order not found' });
            }

            if (order.status !== 'waiting_validation') {
                return res.status(400).json({ success: false, message: 'Ce bon de commande n\'est pas en attente de validation' });
            }

            // Update status to 'sent' after formal validation
            await order.update({
                status: 'sent',
                approvedBy: req.user.id,
                approvedAt: new Date()
            });

            logger.info(`BC Validated (VISA): ${order.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Bon de commande validé et envoyé',
                data: order
            });
        } catch (error) {
            logger.error('BC Validate error:', error);
            res.status(500).json({ success: false, message: error.message || 'Failed to validate order' });
        }
    }
}

module.exports = new PurchaseOrderController();
