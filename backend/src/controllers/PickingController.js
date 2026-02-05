const BaseController = require('./BaseController');
const { SalesOrder, SalesOrderLine, StockMovement, StockLevel, Article, Warehouse, User, Customer, sequelize } = require('../models');
const logger = require('../config/logger');

class PickingController extends BaseController {
    constructor() {
        super(SalesOrder, 'SalesOrder');
    }

    /**
     * Get orders ready for picking (status = 'confirmed')
     */
    async getPendingPicking(req, res) {
        try {
            const orders = await SalesOrder.findAll({
                where: { status: 'confirmed' }, // Ready to pick
                include: [
                    { model: Customer, attributes: ['name'] },
                    { model: User, as: 'salesperson', attributes: ['firstName', 'lastName'] },
                    { model: SalesOrderLine, as: 'lines', include: [Article] }
                ],
                order: [['created_at', 'ASC']] // FIFO
            });

            res.json({ success: true, data: orders });
        } catch (error) {
            logger.error('Error fetching picking list:', error);
            res.status(500).json({ success: false, message: 'Error fetching picking list' });
        }
    }

    /**
     * Validate Picking and Ship Order
     * Transforms 'confirmed' order to 'shipped' (Generating Delivery Note BL)
     */
    async validatePicking(req, res) {
        const t = await sequelize.transaction();
        try {
            const { orderId } = req.params;

            // 1. Fetch Order
            const order = await SalesOrder.findByPk(orderId, {
                include: [{ model: SalesOrderLine, as: 'lines' }],
                transaction: t
            });

            if (!order) throw new Error('Commande introuvable');
            if (order.status !== 'confirmed') throw new Error('Commande non valide pour picking (doit être confirmée)');

            // 2. Process each line (Move stock OUT)
            for (const line of order.lines) {
                // Determine warehouse (from line or default)
                if (!line.warehouseId) {
                    throw new Error(`Entrepôt non défini pour l'article ${line.articleId}`);
                }

                // 2a. Update Stock Level (DecreaseOnHand AND DecreaseReserved)
                const stockLevel = await StockLevel.findOne({
                    where: {
                        articleId: line.articleId,
                        warehouseId: line.warehouseId
                    },
                    transaction: t
                });

                if (!stockLevel) throw new Error(`Stock introuvable pour l'article ${line.articleId}`);

                // Check consistency
                if (parseFloat(stockLevel.quantityReserved) < parseFloat(line.quantity)) {
                    logger.warn(`Incohérence stock réservé pour article ${line.articleId}: Réservé ${stockLevel.quantityReserved} < Picking ${line.quantity}`);
                    // On continue quand même, mais c'est un warning système
                }

                await stockLevel.decrement('quantityOnHand', { by: line.quantity, transaction: t });
                await stockLevel.decrement('quantityReserved', { by: line.quantity, transaction: t });

                // 2b. Create Stock Movement (OUT)
                await StockMovement.create({
                    code: `MVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    movementType: 'OUT',
                    documentType: 'sales_order',
                    documentId: order.id,
                    documentRef: order.code,
                    siteId: order.siteId,
                    warehouseId: line.warehouseId,
                    articleId: line.articleId,
                    quantity: -Math.abs(line.quantity), // Negative for OUT
                    unitCost: line.unitPrice, // Using sales price as valuation for now (simplified) or should fetch avg cost
                    notes: 'Expédition client',
                    createdBy: req.user.id
                }, { transaction: t });

                // 2c. Update line quantity shipped
                await line.update({ quantityShipped: line.quantity }, { transaction: t });
            }

            // 3. Update Order Status
            await order.update({
                status: 'shipped',
                shippingDate: new Date() // Add shippingDate to model if needed
            }, { transaction: t });

            await t.commit();

            logger.info(`Picking Validated & Shipped: ${order.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Expédition validée et Bon de Livraison généré',
                data: order
            });

        } catch (error) {
            await t.rollback();
            logger.error('Error validating picking:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = new PickingController();
