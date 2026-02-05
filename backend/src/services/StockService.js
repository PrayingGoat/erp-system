const { StockLevel, StockMovement, Article, sequelize } = require('../models');
const logger = require('../config/logger');

class StockService {

    /**
     * Process an INCOMING stock movement (Reception, Return, Adjustment +)
     * This handles Cost Calculation (CUMP)
     */
    async processEntry(data, transaction) {
        const {
            articleId, siteId, warehouseId, locationId,
            quantity, unitCost,
            documentType, documentId, documentRef,
            userId, batchNumber, expiryDate
        } = data;

        const ValuationService = require('./ValuationService');
        const TraceabilityService = require('./TraceabilityService');

        // 1. Validate Period
        await ValuationService.validateMovementDate(new Date());

        // 2. Ensure Batch exists during Entry (Atomic)
        if (batchNumber) {
            const { StockBatch } = require('../models');
            await StockBatch.findOrCreate({
                where: { articleId, batchNumber },
                defaults: {
                    expiryDate: expiryDate || null,
                    status: 'available'
                },
                transaction
            });
            // We don't log "created" here as findOrCreate handles both cases silently
        }

        // 3. Create Movement Record
        const article = await Article.findByPk(articleId, { transaction });
        const currentAvgCost = Number(article.averageCost || 0);

        const movement = await StockMovement.create({
            code: `MVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            movementType: data.movementType || 'reception',
            movementDate: new Date(),
            documentType,
            documentId,
            documentRef,
            siteId,
            warehouseId,
            locationId,
            articleId,
            batchNumber,
            quantity,
            unitCost,
            previousWeightedCost: currentAvgCost,
            createdBy: userId
        }, { transaction });

        // 4. Update or Create StockLevel
        const [level, created] = await StockLevel.findOrCreate({
            where: {
                siteId,
                warehouseId,
                articleId,
                locationId: locationId || null,
                batchNumber: batchNumber || null
            },
            defaults: {
                quantityOnHand: 0,
                quantityReserved: 0
            },
            transaction
        });

        await level.increment('quantityOnHand', { by: quantity, transaction });
        await level.update({ lastMovementAt: new Date() }, { transaction });

        // 5. Update CUMP (Average Cost)
        if (unitCost !== undefined && unitCost !== null && quantity > 0) {
            const newAvgCost = await ValuationService.updateAverageCost(articleId, quantity, unitCost, transaction);
            await movement.update({ newWeightedCost: newAvgCost }, { transaction });
        }

        return movement;
    }

    /**
     * Process an OUTGOING stock movement (Delivery, Adjustment -)
     */
    async processExit(data, transaction) {
        const {
            articleId, siteId, warehouseId, locationId,
            quantity,
            documentType, documentId, documentRef,
            userId, batchNumber
        } = data;

        const ValuationService = require('./ValuationService');
        const TraceabilityService = require('./TraceabilityService');

        // 1. Validate Period
        await ValuationService.validateMovementDate(new Date());

        // 2. Validate Batch (if provided or required)
        await TraceabilityService.validateBatch(articleId, batchNumber, quantity);

        // 3. Check stock availability
        const level = await StockLevel.findOne({
            where: {
                siteId,
                warehouseId,
                articleId,
                locationId: locationId || null,
                batchNumber: batchNumber || null
            },
            transaction
        });

        if (!level || Number(level.quantityOnHand) < quantity) {
            throw new Error(`Stock insuffisant pour l'article ${articleId} (Lot: ${batchNumber || 'N/A'})`);
        }

        // 4. Create Movement (Negative quantity)
        const article = await Article.findByPk(articleId, { transaction });

        await StockMovement.create({
            code: `MVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            movementType: data.movementType || 'delivery',
            movementDate: new Date(),
            documentType,
            documentId,
            documentRef,
            siteId,
            warehouseId,
            locationId,
            articleId,
            batchNumber,
            quantity: -quantity,
            unitCost: article.averageCost,
            createdBy: userId
        }, { transaction });

        // 5. Update Level
        await level.decrement('quantityOnHand', { by: quantity, transaction });
        await level.update({ lastMovementAt: new Date() }, { transaction });
    }

    /**
     * Process a STOCK TRANSFER between warehouses
     */
    async processTransfer(data, transaction) {
        const {
            articleId,
            sourceWarehouseId,
            destWarehouseId,
            quantity,
            userId,
            documentRef
        } = data;

        // 1. Get Warehouses to find Site IDs
        const sourceWh = await Warehouse.findByPk(sourceWarehouseId, { transaction });
        const destWh = await Warehouse.findByPk(destWarehouseId, { transaction });

        if (!sourceWh || !destWh) throw new Error('Source or Destination warehouse not found');

        // 2. EXIT FROM SOURCE
        await this.processExit({
            articleId,
            siteId: sourceWh.siteId,
            warehouseId: sourceWarehouseId,
            quantity,
            movementType: 'transfer_out',
            documentType: 'transfer',
            documentRef,
            userId
        }, transaction);

        // 3. ENTRY TO DESTINATION
        // Note: unitCost is the current average cost of the article
        const article = await Article.findByPk(articleId, { transaction });
        await this.processEntry({
            articleId,
            siteId: destWh.siteId,
            warehouseId: destWarehouseId,
            quantity,
            unitCost: article.averageCost,
            movementType: 'transfer_in',
            documentType: 'transfer',
            documentRef,
            userId
        }, transaction);

        logger.info(`Stock Transfer: ${quantity} of ${articleId} from ${sourceWarehouseId} to ${destWarehouseId}`);
    }

    /**
     * Process a MANUAL stock adjustment with Min/Max validation
     */
    async processAdjustment(data, transaction) {
        const {
            articleId, siteId, warehouseId, quantity,
            movementType, // 'adjustment_in' or 'adjustment_out'
            userId, documentRef
        } = data;

        const article = await Article.findByPk(articleId, { transaction });
        if (!article) throw new Error('Article not found');

        const qty = Number(quantity);
        const min = Number(article.minStockLevel || 0);
        const max = Number(article.maxStockLevel || 0);

        // Validation based on user request: 
        // "si le stock ajouté est inférieur au stock min ... ou supérieur au stock max ... impossible"
        if (qty < min && min > 0) {
            throw new Error(`Impossible : La quantité ajoutée (${qty}) est inférieure au stock minimum configuré (${min})`);
        }
        if (qty > max && max > 0) {
            throw new Error(`Impossible : La quantité ajoutée (${qty}) est supérieure au stock maximum configuré (${max})`);
        }

        return await this.processEntry({
            articleId, siteId, warehouseId,
            quantity: qty,
            unitCost: article.averageCost,
            movementType: movementType || 'adjustment_in',
            documentType: 'adjustment',
            documentRef,
            userId,
            batchNumber: data.batchNumber,
            expiryDate: data.expiryDate
        }, transaction);
    }
}

module.exports = new StockService();
