const BaseController = require('./BaseController');
const { StockLevel, StockMovement, Article, Warehouse, StockBatch, sequelize } = require('../models');
const logger = require('../config/logger');

class StockController extends BaseController {
    constructor() {
        super(StockLevel, 'StockLevel'); // Primarily manages levels
    }

    /**
     * Get Current Stock Levels (Filtered by Warehouse, Article, etc.)
     */
    async getLevels(req, res) {
        try {
            const where = {};
            if (req.query.warehouseId) where.warehouseId = req.query.warehouseId;
            if (req.query.articleId) where.articleId = req.query.articleId;

            const levels = await StockLevel.findAll({
                where,
                include: [
                    { model: Article, attributes: ['id', 'name', 'code', 'averageCost', 'manageBatch'] },
                    { model: Warehouse, attributes: ['name'] },
                    {
                        model: StockBatch,
                        as: 'batchInfo',
                        attributes: ['expiryDate', 'status'],
                        required: false
                    }
                ]
            });

            res.json({ success: true, data: levels });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error fetching stock levels' });
        }
    }

    /**
     * Get Stock Movements History
     */
    async getMovements(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const offset = (page - 1) * limit;

            const where = {};
            if (req.query.articleId) where.articleId = req.query.articleId;
            if (req.query.warehouseId) where.warehouseId = req.query.warehouseId;

            const { rows, count } = await StockMovement.findAndCountAll({
                where,
                limit,
                offset,
                order: [['movement_date', 'DESC']],
                include: [
                    { model: Article, attributes: ['code', 'name'] }
                ]
            });

            res.json({
                success: true,
                data: rows,
                pagination: { total: count, page, limit }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error fetching movements' });
        }
    }

    /**
     * Get Active Warehouses
     */
    async getWarehouses(req, res) {
        try {
            const warehouses = await Warehouse.findAll({
                where: { isActive: true },
                attributes: ['id', 'name', 'code']
            });
            res.json({ success: true, data: warehouses });
        } catch (error) {
            logger.error('Error fetching warehouses:', error);
            res.status(500).json({ success: false, message: 'Error fetching warehouses' });
        }
    }
    /**
     * Create a manual Stock Transfer
     */
    async createTransfer(req, res) {
        const t = await sequelize.transaction();
        try {
            const StockService = require('../services/StockService');
            const { articleId, sourceWarehouseId, destWarehouseId, quantity, documentRef } = req.body;

            await StockService.processTransfer({
                articleId,
                sourceWarehouseId,
                destWarehouseId,
                quantity: Number(quantity),
                userId: req.user.id,
                documentRef: documentRef || `TRF-${Date.now()}`
            }, t);

            await t.commit();
            res.status(201).json({ success: true, message: 'Transfer successful' });
        } catch (error) {
            await t.rollback();
            logger.error('Error creating transfer:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Manual stock adjustment with validation
     */
    async adjustStock(req, res) {
        const t = await sequelize.transaction();
        try {
            const StockService = require('../services/StockService');
            const { articleId, warehouseId, quantity, documentRef, batchNumber, expiryDate } = req.body;

            const warehouse = await Warehouse.findByPk(warehouseId, { transaction: t });
            if (!warehouse) throw new Error('Warehouse not found');

            await StockService.processAdjustment({
                articleId,
                siteId: warehouse.siteId,
                warehouseId,
                quantity: Number(quantity),
                userId: req.user.id,
                documentRef: documentRef || 'Manual Adjustment',
                batchNumber,
                expiryDate
            }, t);

            await t.commit();
            res.json({ success: true, message: 'Stock mis à jour avec succès' });
        } catch (error) {
            await t.rollback();
            logger.error('Error adjusting stock:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = new StockController();
