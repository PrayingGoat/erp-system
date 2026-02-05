const { sequelize } = require('../config/sequelize');
const { Op } = require('sequelize');
const { SalesOrder, StockLevel, Article } = require('../models');
const logger = require('../config/logger');

class ReportingService {

    /**
     * Get Direction / General Management KPIs
     * - Turnover (CA)
     * - Gross Margin (Marge Brute % & net)
     * - Stock Value (Total Asset)
     * - Turnover Rate (Rotation)
     */
    async getDirectionKPIs(startDate, endDate) {
        // 1. Turnover & Margin
        // Turnover = Sum of Total Amount of CONFIRMED or DELIVERED orders
        // Margin = Sales - Cost (using SalesOrderLine logic if detailed, or standardized margin)
        // For simplicity Phase 4: We calculate Margin based on SalesOrderLine Profitability if available,
        // OR we estimate it: Total Sales - (Total Sales * 0.7) (if no cost data) - BUT we have cost data in stock moves.
        // Let's use SalesOrderLine.totalPriceNet - SalesOrderLine.totalCost (if we tracked it). 
        // We added unitCost to SalesOrderLine previously? Let's check. 
        // If not, we use AverageCost from Articles * Qty.

        // Raw Query for Performance on Sales & Margin
        const salesStats = await sequelize.query(`
            SELECT 
                SUM(sl.total_price_net) as turnover,
                SUM(sl.quantity * COALESCE(a.average_cost, 0)) as total_cost
            FROM sales_order_lines sl
            JOIN sales_orders so ON sl.order_id = so.id
            JOIN articles a ON sl.article_id = a.id
            WHERE so.status IN ('confirmed', 'delivered', 'invoiced')
            AND so.order_date BETWEEN :startDate AND :endDate
        `, {
            replacements: { startDate, endDate },
            type: sequelize.QueryTypes.SELECT
        });

        const turnover = parseFloat(salesStats[0]?.turnover || 0);
        const costOfGoodsSold = parseFloat(salesStats[0]?.total_cost || 0);
        const grossMargin = turnover - costOfGoodsSold;
        const marginRate = turnover > 0 ? (grossMargin / turnover) * 100 : 0;

        // 2. Stock Value Current
        const [stockValueResult] = await sequelize.query(`
            SELECT SUM(sl.quantity_on_hand * COALESCE(a.average_cost, 0)) as total_value
            FROM stock_levels sl
            JOIN articles a ON sl.article_id = a.id
            WHERE sl.quantity_on_hand > 0
        `);
        const stockValue = parseFloat(stockValueResult[0]?.total_value || 0);

        // 3. Stock Value M-1 (Approximation or Snapshot)
        // Ideally we use StockPeriod snapshots. If not available, we use current.
        // Let's placeholder M-1 for now as 'Unknown' or estimate.
        // Todo: Implement historical reconstruction based on movements.

        // 4. Stock Turnover Rate (Rotation)
        // Formula: Cost of Goods Sold / Average Stock
        // Here we use Current Stock as proxy for Average Stock for simplicity in V1
        const turnoverRate = stockValue > 0 ? (costOfGoodsSold / stockValue) : 0;

        return {
            turnover,
            grossMargin,
            marginRate,
            costOfGoodsSold,
            stockValue,
            turnoverRate
        };
    }
}

module.exports = new ReportingService();
