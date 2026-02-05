const { StockPeriod } = require('../models');
const ValuationService = require('../services/ValuationService');
const logger = require('../config/logger');

class StockPeriodController {
    /**
     * List all periods
     */
    async getAll(req, res) {
        try {
            const periods = await StockPeriod.findAll({
                order: [['year', 'DESC'], ['month', 'DESC']]
            });
            res.json({ success: true, data: periods });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Close a period
     */
    async close(req, res) {
        try {
            const { month, year } = req.body;
            if (!month || !year) throw new Error('Month and Year are required');

            const period = await ValuationService.closePeriod(month, year, req.user.id);

            res.json({
                success: true,
                message: `La période ${month}/${year} a été clôturée avec succès.`,
                data: period
            });
        } catch (error) {
            logger.error('Error closing period:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Reopen a period
     */
    async reopen(req, res) {
        try {
            const { month, year } = req.body;
            if (!month || !year) throw new Error('Month and Year are required');

            const period = await ValuationService.reopenPeriod(month, year, req.user.id);

            res.json({
                success: true,
                message: `La période ${month}/${year} a été réouverte avec succès.`,
                data: period
            });
        } catch (error) {
            logger.error('Error reopening period:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = new StockPeriodController();
