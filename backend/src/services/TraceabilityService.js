const { StockBatch, StockLevel, Article, sequelize } = require('../models');
const { Op } = require('sequelize');
const logger = require('../config/logger');

class TraceabilityService {
    /**
     * Validate a batch number for a specific article
     * Checks if batch is required, exists, and is not expired
     */
    static async validateBatch(articleId, batchNumber, quantity = 0) {
        const article = await Article.findByPk(articleId);
        if (!article) throw new Error('Article introuvable');

        // If batch management is disabled but batch is provided, we allow it but log a warning
        if (!article.manageBatch && batchNumber) {
            logger.warn(`Batch provided for non-batch article ${article.code}`);
        }

        // If batch management is ENABLED, batch is MANDATORY
        if (article.manageBatch && !batchNumber) {
            throw new Error(`Le numéro de lot est obligatoire pour l'article ${article.code}`);
        }

        if (batchNumber) {
            const batch = await StockBatch.findOne({
                where: { articleId, batchNumber }
            });

            if (!batch) {
                // We create a generic batch entry if it doesn't exist? 
                // Better to have it created during reception.
                throw new Error(`Le lot ${batchNumber} n'existe pas pour cet article`);
            }

            if (batch.status === 'expired' || (batch.expiryDate && new Date(batch.expiryDate) < new Date())) {
                throw new Error(`Le lot ${batchNumber} est périmé`);
            }

            if (batch.status !== 'available') {
                throw new Error(`Le lot ${batchNumber} n'est pas disponible (statut: ${batch.status})`);
            }
        }

        return true;
    }

    /**
     * FEFO Allocation (First Expired First Out)
     * Suggests batches to pick based on closest expiry date
     */
    static async suggestBatchesFEFO(articleId, warehouseId, requiredQuantity) {
        // Find available stock levels with batches, ordered by expiry date
        const stockWithBatches = await StockLevel.findAll({
            where: {
                articleId,
                warehouseId,
                quantityOnHand: { [Op.gt]: sequelize.col('quantity_reserved') }
            },
            include: [
                {
                    model: StockBatch,
                    as: 'batchInfo', // Need to check if this association exists or use batchNumber
                    where: { status: 'available' },
                    required: false
                }
            ],
            // This logic is tricky because we need the link between StockLevel and StockBatch
            // Since StockLevel has batch_number, we can join on that
        });

        // Refining: Let's use a raw query or ensured association
        const batches = await sequelize.query(`
            SELECT sl.*, sb.expiry_date, sb.batch_number as b_num
            FROM stock_levels sl
            LEFT JOIN stock_batches sb ON sl.article_id = sb.article_id AND sl.batch_number = sb.batch_number
            WHERE sl.article_id = :articleId 
              AND sl.warehouse_id = :warehouseId
              AND sl.quantity_on_hand > sl.quantity_reserved
              AND (sb.status IS NULL OR sb.status = 'available')
              AND (sb.expiry_date IS NULL OR sb.expiry_date > CURRENT_DATE)
            ORDER BY sb.expiry_date ASC NULLS LAST, sl.created_at ASC
        `, {
            replacements: { articleId, warehouseId },
            type: sequelize.QueryTypes.SELECT
        });

        let remaining = requiredQuantity;
        const allocation = [];

        for (const batch of batches) {
            if (remaining <= 0) break;

            const available = parseFloat(batch.quantity_on_hand) - parseFloat(batch.quantity_reserved);
            const toPick = Math.min(remaining, available);

            allocation.push({
                batchNumber: batch.batch_number,
                quantity: toPick,
                expiryDate: batch.expiry_date
            });

            remaining -= toPick;
        }

        if (remaining > 0) {
            throw new Error(`Stock insuffisant pour satisfaire l'allocation FEFO (Manque ${remaining})`);
        }

        return allocation;
    }

    /**
     * FIFO Allocation (First In First Out)
     */
    static async suggestBatchesFIFO(articleId, warehouseId, requiredQuantity) {
        const batches = await sequelize.query(`
            SELECT sl.*, sb.expiry_date
            FROM stock_levels sl
            LEFT JOIN stock_batches sb ON sl.article_id = sb.article_id AND sl.batch_number = sb.batch_number
            WHERE sl.article_id = :articleId 
              AND sl.warehouse_id = :warehouseId
              AND sl.quantity_on_hand > sl.quantity_reserved
              AND (sb.status IS NULL OR sb.status = 'available')
            ORDER BY sl.created_at ASC
        `, {
            replacements: { articleId, warehouseId },
            type: sequelize.QueryTypes.SELECT
        });

        let remaining = requiredQuantity;
        const allocation = [];

        for (const batch of batches) {
            if (remaining <= 0) break;

            const available = parseFloat(batch.quantity_on_hand) - parseFloat(batch.quantity_reserved);
            const toPick = Math.min(remaining, available);

            allocation.push({
                batchNumber: batch.batch_number,
                quantity: toPick
            });

            remaining -= toPick;
        }

        if (remaining > 0) {
            throw new Error(`Stock insuffisant pour satisfaire l'allocation FIFO (Manque ${remaining})`);
        }

        return allocation;
    }
}

module.exports = TraceabilityService;
