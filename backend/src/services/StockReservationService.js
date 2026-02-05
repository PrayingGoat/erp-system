const { StockLevel, SalesOrder, SalesOrderLine, Article, sequelize } = require('../models');
const logger = require('../config/logger');

/**
 * Service de réservation de stock
 * Conforme CDC : bloquer ventes si stock insuffisant
 */
class StockReservationService {
    /**
     * Vérifie la disponibilité avant création commande
     * @param {UUID} articleId 
     * @param {number} quantity 
     * @param {UUID} warehouseId 
     * @returns {Promise<{available: boolean, currentStock: number, reserved: number}>}
     */
    static async checkAvailability(articleId, quantity, warehouseId) {
        try {
            const stockLevels = await StockLevel.findAll({
                where: {
                    articleId,
                    warehouseId
                }
            });

            if (!stockLevels || stockLevels.length === 0) {
                return {
                    available: false,
                    currentStock: 0,
                    reserved: 0,
                    reason: 'Aucun stock trouvé pour cet article'
                };
            }

            // Calculer le total cumulé sur tous les lots
            const totals = stockLevels.reduce((acc, sl) => {
                acc.onHand += parseFloat(sl.quantityOnHand || 0);
                acc.reserved += parseFloat(sl.quantityReserved || 0);
                return acc;
            }, { onHand: 0, reserved: 0 });

            const availableQty = totals.onHand - totals.reserved;
            const available = availableQty >= quantity;

            return {
                available,
                currentStock: totals.onHand,
                reserved: totals.reserved,
                availableQty: availableQty,
                reason: available ? null : `Stock total insuffisant (${availableQty.toLocaleString()} disponible sur tous les lots, ${quantity.toLocaleString()} demandé)`
            };
        } catch (error) {
            logger.error('Error checking stock availability:', error);
            throw error;
        }
    }

    /**
     * Réserve le stock pour une commande vente
     * @param {UUID} salesOrderId 
     * @param {Array} lines - [{articleId, quantity, warehouseId}]
     */
    static async reserveForSalesOrder(salesOrderId, lines, existingTransaction = null) {
        const t = existingTransaction || await sequelize.transaction();

        try {
            const TraceabilityService = require('./TraceabilityService');

            // Récupérer la commande pour le warehouse de secours
            const order = await SalesOrder.findByPk(salesOrderId, { transaction: t });
            if (!order) throw new Error(`Commande ${salesOrderId} introuvable`);

            for (const line of lines) {
                const article = await Article.findByPk(line.articleId, { transaction: t });
                if (!article) throw new Error(`Article ${line.articleId} introuvable`);

                const warehouseId = line.warehouseId || order.warehouseId;
                if (!warehouseId) throw new Error(`Warehouse non spécifié pour la ligne d'article ${line.articleId}`);

                // 1. Déterminer l'allocation (FIFO/FEFO)
                let allocations = [];
                if (article.manageExpiration) {
                    allocations = await TraceabilityService.suggestBatchesFEFO(line.articleId, warehouseId, line.quantity);
                } else {
                    allocations = await TraceabilityService.suggestBatchesFIFO(line.articleId, warehouseId, line.quantity);
                }

                // 2. Réserver sur chaque lot trouvé
                for (let i = 0; i < allocations.length; i++) {
                    const alloc = allocations[i];

                    const stockLevel = await StockLevel.findOne({
                        where: {
                            articleId: line.articleId,
                            warehouseId,
                            batchNumber: alloc.batchNumber || null
                        },
                        transaction: t
                    });

                    if (!stockLevel) throw new Error(`Stock introuvable pour le lot ${alloc.batchNumber} de l'article ${line.articleId}`);

                    await stockLevel.increment('quantityReserved', {
                        by: alloc.quantity,
                        transaction: t
                    });

                    // Gestion de la ligne de commande (SalesOrderLine)
                    if (i === 0) {
                        // On met à jour la ligne existante pour le premier lot
                        await SalesOrderLine.update(
                            { batchNumber: alloc.batchNumber, quantity: alloc.quantity },
                            { where: { id: line.id }, transaction: t }
                        );
                    } else {
                        // Pour les lots suivants, on "split" la ligne : on en crée une nouvelle identique
                        const lineData = line.toJSON ? line.toJSON() : { ...line };
                        delete lineData.id;
                        delete lineData.createdAt;
                        delete lineData.updatedAt;

                        await SalesOrderLine.create({
                            ...lineData,
                            quantity: alloc.quantity,
                            batchNumber: alloc.batchNumber
                        }, { transaction: t });

                        logger.info(`Line Split: New line created for Lot ${alloc.batchNumber} (Qty: ${alloc.quantity})`);
                    }
                }

                logger.info(`Stock reserved for SalesOrder ${salesOrderId}: ${line.quantity} units of ${line.articleId}`);
            }

            if (!existingTransaction) await t.commit();
            return { success: true };
        } catch (error) {
            if (!existingTransaction) await t.rollback();
            logger.error('Error reserving stock:', error);
            throw error;
        }
    }

    /**
     * Libère les réservations liées à une commande (si annulation)
     * @param {UUID} salesOrderId 
     */
    static async releaseReservations(salesOrderId, existingTransaction = null) {
        const t = existingTransaction || await sequelize.transaction();

        try {
            // Récupérer toutes les lignes de la commande
            const order = await SalesOrder.findByPk(salesOrderId, {
                include: [{ model: SalesOrderLine, as: 'lines' }],
                transaction: t
            });

            if (!order || !order.lines) {
                throw new Error('Commande introuvable');
            }

            // Libérer chaque ligne
            for (const line of order.lines) {
                if (!line.warehouseId) {
                    logger.warn(`No warehouseId for order line ${line.id}, skipping release`);
                    continue;
                }

                const stockLevel = await StockLevel.findOne({
                    where: {
                        articleId: line.articleId,
                        warehouseId: line.warehouseId,
                        batchNumber: line.batchNumber || null
                    },
                    transaction: t
                });

                if (stockLevel) {
                    await stockLevel.decrement('quantityReserved', {
                        by: line.quantity,
                        transaction: t
                    });

                    logger.info(`Stock reservation released: Article ${line.articleId}, Lot: ${line.batchNumber}, Qty: ${line.quantity}`);
                }
            }

            if (!existingTransaction) await t.commit();
            return { success: true };

        } catch (error) {
            if (!existingTransaction) await t.rollback();
            logger.error('Error releasing stock:', error);
            throw error;
        }
    }

    /**
     * Obtient le stock disponible d'un article (non réservé)
     */
    static async getAvailableStock(articleId, warehouseId = null) {
        const whereClause = { articleId };
        if (warehouseId) whereClause.warehouseId = warehouseId;

        const stockLevels = await StockLevel.findAll({ where: whereClause });

        return stockLevels.map(sl => ({
            warehouseId: sl.warehouseId,
            quantityOnHand: parseFloat(sl.quantityOnHand),
            quantityReserved: parseFloat(sl.quantityReserved),
            quantityAvailable: parseFloat(sl.quantityOnHand) - parseFloat(sl.quantityReserved)
        }));
    }
}

module.exports = StockReservationService;
