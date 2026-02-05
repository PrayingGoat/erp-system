const { Article, StockPeriod, sequelize } = require('../models');
const logger = require('../config/logger');

class ValuationService {
    /**
     * Update Weighted Average Cost (CUMP / averageCost)
     * To be called after each purchase reception or positive adjustment
     * Formula: (OldQty * OldAvgCost + NewQty * NewCost) / (OldQty + NewQty)
     */
    static async updateAverageCost(articleId, newQuantity, unitPrice, transaction = null) {
        try {
            const article = await Article.findByPk(articleId, { transaction });
            if (!article) throw new Error('Article introuvable');

            const StockLevel = require('../models/StockLevel');
            const totalStock = await StockLevel.sum('quantity_on_hand', {
                where: { articleId },
                transaction
            }) || 0;

            const oldStock = totalStock - newQuantity;
            const oldAverageCost = parseFloat(article.averageCost) || 0;

            let updatedAverageCost;

            if (totalStock <= 0) {
                // If stock is zero or negative after this, the new price becomes the average
                updatedAverageCost = unitPrice;
            } else if (oldStock <= 0) {
                // If we started from zero, new price is the average
                updatedAverageCost = unitPrice;
            } else {
                updatedAverageCost = ((oldStock * oldAverageCost) + (newQuantity * unitPrice)) / totalStock;
            }

            await article.update({
                averageCost: updatedAverageCost,
                lastPurchasePrice: unitPrice // Optional tracking
            }, { transaction });

            logger.info(`CUMP Updated for Article ${article.code}: New Avg Cost = ${updatedAverageCost}`);
            return updatedAverageCost;

        } catch (error) {
            logger.error('Error updating average cost:', error);
            throw error;
        }
    }

    /**
     * Check if a date is in a closed stock period
     */
    static async isPeriodClosed(date) {
        const d = new Date(date);
        const month = d.getMonth() + 1;
        const year = d.getFullYear();

        const period = await StockPeriod.findOne({
            where: { month, year, status: 'closed' }
        });

        return !!period;
    }

    /**
     * Enforce period check before any stock movement
     */
    static async validateMovementDate(date) {
        const closed = await this.isPeriodClosed(date);
        if (closed) {
            throw new Error(`La période de stock pour ce mois (${new Date(date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}) est CLÔTURÉE. Aucun mouvement n'est autorisé.`);
        }
        return true;
    }

    /**
     * Close a month
     */
    static async closePeriod(month, year, userId) {
        try {
            const [period] = await StockPeriod.findOrCreate({
                where: { month, year },
                defaults: { status: 'open' }
            });

            if (period.status === 'closed') {
                throw new Error('Cette période est déjà clôturée');
            }

            await period.update({
                status: 'closed',
                closedAt: new Date(),
                closedBy: userId
            });

            logger.info(`Stock Period Closed: ${month}/${year} by user ${userId}`);
            return period;
        } catch (error) {
            logger.error('Error closing period:', error);
            throw error;
        }
    }

    /**
     * Reopen a closed month
     */
    static async reopenPeriod(month, year, userId) {
        try {
            const period = await StockPeriod.findOne({
                where: { month, year }
            });

            if (!period) {
                throw new Error('Période introuvable');
            }

            if (period.status !== 'closed') {
                throw new Error('Cette période n\'est pas clôturée');
            }

            await period.update({
                status: 'open',
                closedAt: null,
                closedBy: null
            });

            logger.info(`Stock Period Reopened: ${month}/${year} by user ${userId}`);
            return period;
        } catch (error) {
            logger.error('Error reopening period:', error);
            throw error;
        }
    }
}

module.exports = ValuationService;
