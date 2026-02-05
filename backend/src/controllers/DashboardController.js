const { sequelize } = require('../config/sequelize');
const { SalesOrder, PurchaseOrder, StockLevel, Article, User } = require('../models');
const { Op } = require('sequelize');

class DashboardController {

    /**
     * Get Main Dashboard Stats
     */
    async getStats(req, res) {
        try {
            const today = new Date();
            const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

            // 1. Sales Turnover (Current Month)
            // Pending: check status 'invoiced' or 'shipped'? Let's take specific confirmed statuses.
            const salesTurnover = await SalesOrder.sum('total_amount', {
                where: {
                    order_date: { [Op.gte]: firstDayOfMonth },
                    status: { [Op.notIn]: ['draft', 'cancelled'] }
                }
            }) || 0;

            // 2. Total Stock Value
            // Need to multiply quantityOnHand by averageCost for each article in stock
            // This is complex in pure Sequelize without raw query if models aren't perfectly joined for this.
            // Easiest is raw SQL or iterating if dataset is small.
            // Raw SQL is much faster for aggregation.
            const [stockValueResult] = await sequelize.query(`
        SELECT SUM(sl.quantity_on_hand * COALESCE(a.average_cost, 0)) as total_value
        FROM stock_levels sl
        JOIN articles a ON sl.article_id = a.id
        WHERE sl.quantity_on_hand > 0
      `);
            const stockValue = stockValueResult[0]?.total_value || 0;

            // 3. Pending Orders (To Process)
            const pendingSales = await SalesOrder.count({ where: { status: 'confirmed' } });
            const pendingPurchases = await PurchaseOrder.count({ where: { status: 'draft' } }); // Waiting for approval

            // 4. Low Stock Alerts
            const lowStockCount = await sequelize.query(`
        SELECT COUNT(*) as count 
        FROM stock_levels sl
        JOIN articles a ON sl.article_id = a.id
        WHERE sl.quantity_on_hand <= a.min_stock_level
      `);

            // 5. Current Period Status
            const month = today.getMonth() + 1;
            const year = today.getFullYear();
            const ValuationService = require('../services/ValuationService');
            const isClosed = await ValuationService.isPeriodClosed(today);

            res.json({
                success: true,
                data: {
                    salesTurnover: Number(salesTurnover),
                    stockValue: Number(stockValue),
                    pendingSales,
                    pendingPurchases,
                    lowStockAlerts: Number(lowStockCount[0][0]?.count || 0),
                    currentPeriodStatus: isClosed ? 'closed' : 'open',
                    currentPeriodLabel: today.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
                }
            });
        } catch (error) {
            console.error('Dashboard Error:', error);
            res.status(500).json({ success: false, message: 'Error fetching stats' });
        }
    }

    /**
     * Get Recent Activity
     */
    async getRecentActivity(req, res) {
        try {
            const recentOrders = await SalesOrder.findAll({
                limit: 5,
                order: [['created_at', 'DESC']],
                include: [{ model: User, as: 'salesperson', attributes: ['firstName', 'lastName'] }],
                attributes: ['code', 'total_amount', 'status', 'created_at']
            });

            res.json({ success: true, data: recentOrders });
        } catch (error) {
            res.status(500).json({ success: false });
        }
    }
}

module.exports = new DashboardController();
