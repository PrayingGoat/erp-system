const BaseController = require('./BaseController');
const { Customer } = require('../models');
const logger = require('../config/logger');

class CustomerController extends BaseController {
    constructor() {
        super(Customer, 'Customer');
    }

    /**
     * Override create to handle code generation and field mapping
     */
    async create(req, res) {
        try {
            const data = { ...req.body };

            // Auto-generate code if missing
            if (!data.code) {
                data.code = `CUST-${Date.now()}`;
            }

            // Map taxNumber (frontend) to taxId (backend model)
            if (data.taxNumber && !data.taxId) {
                data.taxId = data.taxNumber;
            }

            req.body = data;
            return super.create(req, res);
        } catch (error) {
            logger.error('Error in CustomerController.create:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Override update to handle field mapping
     */
    async update(req, res) {
        try {
            const data = { ...req.body };

            // Map taxNumber (frontend) to taxId (backend model)
            if (data.taxNumber && !data.taxId) {
                data.taxId = data.taxNumber;
            }

            req.body = data;
            return super.update(req, res);
        } catch (error) {
            logger.error('Error in CustomerController.update:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = new CustomerController();
