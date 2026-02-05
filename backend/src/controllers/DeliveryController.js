const BaseController = require('./BaseController');
const { Delivery, DeliveryLine, SalesOrder, SalesOrderLine, Article, User, sequelize } = require('../models');
const StockService = require('../services/StockService');
const logger = require('../config/logger');

class DeliveryController extends BaseController {
    constructor() {
        super(Delivery, 'Delivery');
    }

    /**
     * Create Delivery Note (BL) and trigger Stock Exit
     */
    async create(req, res) {
        const t = await sequelize.transaction();

        try {
            const { lines, orderId, ...deliveryData } = req.body;

            // Auto-generate Code
            if (!deliveryData.code) {
                deliveryData.code = `BL-${Date.now()}`;
            }

            deliveryData.orderId = orderId;
            deliveryData.shipperId = req.user.id;

            // 1. Create Header
            const delivery = await Delivery.create(deliveryData, { transaction: t });

            // 2. Create Lines and Process Stock Exit
            if (lines && lines.length > 0) {
                const linesToCreate = lines.map(line => ({
                    ...line,
                    deliveryId: delivery.id
                }));

                await DeliveryLine.bulkCreate(linesToCreate, { transaction: t });

                for (const line of lines) {
                    let batchNumber = null;

                    // Update Order Line shipped qty and get batch info
                    if (orderId && line.orderLineId) {
                        const orderLine = await SalesOrderLine.findByPk(line.orderLineId, { transaction: t });
                        if (orderLine) {
                            await orderLine.increment('quantityShipped', { by: line.quantityDelivered, transaction: t });
                            batchNumber = orderLine.batchNumber; // Use the reserved batch
                        }
                    }

                    // TRIGGER STOCK EXIT
                    try {
                        await StockService.processExit({
                            articleId: line.articleId,
                            siteId: deliveryData.siteId || 'ab28d132-7212-40e1-b44c-314125301826',
                            warehouseId: deliveryData.warehouseId,
                            locationId: line.locationId,
                            batchNumber: batchNumber || line.batchNumber, // Favor reserved batch, allow override
                            quantity: Number(line.quantityDelivered),
                            documentType: 'delivery',
                            documentId: delivery.id,
                            documentRef: delivery.code,
                            userId: req.user.id
                        }, t);
                    } catch (stockError) {
                        throw new Error(`Stock Error for article ${line.articleId}: ${stockError.message}`);
                    }
                }
            }

            // 3. Update Order Status
            if (orderId) {
                await SalesOrder.update({ status: 'shipped' }, { where: { id: orderId }, transaction: t });
            }

            await t.commit();

            logger.info(`Delivery Created: ${delivery.code}`);

            res.status(201).json({
                success: true,
                message: 'Delivery note created and stock updated',
                data: delivery
            });

        } catch (error) {
            await t.rollback();
            logger.error('Error creating Delivery:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
    * Get Delivery details
    */
    async getById(req, res) {
        try {
            const delivery = await Delivery.findByPk(req.params.id, {
                include: [
                    { model: DeliveryLine, as: 'lines', include: [Article] },
                    { model: SalesOrder, attributes: ['code'] }
                ]
            });

            if (!delivery) return res.status(404).json({ success: false, message: 'Delivery not found' });
            res.json({ success: true, data: delivery });
        } catch (error) {
            res.status(500).json({ success: false });
        }
    }
}

module.exports = new DeliveryController();
