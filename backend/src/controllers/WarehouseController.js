const BaseController = require('./BaseController');
const { Warehouse, sequelize } = require('../models');
const logger = require('../config/logger');

class WarehouseController extends BaseController {
    constructor() {
        super(Warehouse, 'Warehouse');
    }

    /**
     * Override create to ensure siteId is set (using default for now if missing)
     */
    async create(req, res) {
        try {
            // Temporary: handle missing siteId by fetching the first available site
            // In a real multi-site setup, siteId should be required from frontend
            if (!req.body.siteId) {
                const [site] = await sequelize.query("SELECT id FROM sites LIMIT 1");
                if (site && site[0]) {
                    req.body.siteId = site[0].id;
                }
            }
            return super.create(req, res);
        } catch (error) {
            logger.error('Error creating warehouse:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = new WarehouseController();
