const ReportingService = require('../services/ReportingService');
const logger = require('../config/logger');

class ReportingController {

    /**
     * Get Direction Stats
     * Default: Current Month
     */
    async getDirectionStats(req, res) {
        try {
            // Default to current month if no dates provided
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

            const startDate = req.query.startDate || startOfMonth;
            const endDate = req.query.endDate || endOfMonth;

            const kpis = await ReportingService.getDirectionKPIs(startDate, endDate);

            res.json({
                success: true,
                data: kpis,
                meta: {
                    period: { startDate, endDate }
                }
            });
        } catch (error) {
            logger.error('Error fetching direction stats:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new ReportingController();
