const BaseController = require('./BaseController');
const { Reception, ReceptionLine, PurchaseOrder, PurchaseOrderLine, Article, User, sequelize } = require('../models');
const StockService = require('../services/StockService');
const logger = require('../config/logger');

class ReceptionController extends BaseController {
    constructor() {
        super(Reception, 'Reception');
    }

    /**
     * Create Reception (usually from a Purchase Order)
     */
    async create(req, res) {
        const t = await sequelize.transaction();

        try {
            const { lines, orderId, ...receptionData } = req.body;

            // Auto-generate Code
            if (!receptionData.code) {
                receptionData.code = `BR-${Date.now()}`;
            }

            receptionData.orderId = orderId;
            receptionData.receiverId = req.user.id;

            // 1. Create Header
            const reception = await Reception.create(receptionData, { transaction: t });

            // 2. Create Lines & Update Stock
            if (lines && lines.length > 0) {
                const linesToCreate = lines.map(line => ({
                    ...line,
                    receptionId: reception.id
                }));

                await ReceptionLine.bulkCreate(linesToCreate, { transaction: t });

                for (const line of lines) {
                    let unitCost = 0;

                    // Update Order Line (if linked)
                    if (orderId && line.orderLineId) {
                        const orderLine = await PurchaseOrderLine.findByPk(line.orderLineId, { transaction: t });
                        if (orderLine) {
                            await orderLine.increment('quantityReceived', { by: line.quantityReceived, transaction: t });
                            unitCost = Number(orderLine.unitPrice);
                        }
                    }

                    // TRIGGER STOCK MOVEMENT
                    await StockService.processEntry({
                        articleId: line.articleId,
                        siteId: receptionData.siteId || 'ab28d132-7212-40e1-b44c-314125301826',
                        warehouseId: receptionData.warehouseId,
                        locationId: line.locationId,
                        batchNumber: line.batchNumber, // Pass batch number
                        expiryDate: line.expiryDate, // NEW: Pass expiry date to processEntry
                        quantity: Number(line.quantityReceived),
                        unitCost: unitCost,
                        documentType: 'reception',
                        documentId: reception.id,
                        documentRef: reception.code,
                        userId: req.user.id
                    }, t);
                }
            }

            // 4. Update Order Status if Fully Received
            if (orderId) {
                await PurchaseOrder.update({ status: 'partial_receipt' }, { where: { id: orderId }, transaction: t });
            }

            await t.commit();

            logger.info(`Reception Created: ${reception.code}`);

            res.status(201).json({
                success: true,
                message: 'Goods received successfully and stock updated',
                data: reception
            });

        } catch (error) {
            await t.rollback();
            logger.error('Error creating Reception:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Get Reception details
     */
    async getById(req, res) {
        try {
            const reception = await Reception.findByPk(req.params.id, {
                include: [
                    { model: ReceptionLine, as: 'lines', include: [Article] },
                    { model: User, as: 'receiver', attributes: ['id', 'firstName', 'lastName'] },
                    { model: PurchaseOrder, attributes: ['id', 'code'] }
                ]
            });

            if (!reception) return res.status(404).json({ success: false, message: 'Reception not found' });

            res.json({ success: true, data: reception });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server Error' });
        }
    }
}

module.exports = new ReceptionController();
