const logger = require('../config/logger');

class BaseController {
    constructor(model, resourceName) {
        this.model = model;
        this.resourceName = resourceName;
    }

    /**
     * List all resources with pagination and filtering
     */
    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;

            // Apply query filters
            const whereClause = req.filterQuery || {};

            const { rows, count } = await this.model.findAndCountAll({
                limit,
                offset,
                where: whereClause,
                order: [['created_at', 'DESC']]
            });

            res.json({
                success: true,
                data: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    totalPages: Math.ceil(count / limit)
                }
            });
        } catch (error) {
            logger.error(`Error fetching ${this.resourceName}s:`, error);
            res.status(500).json({
                success: false,
                message: `Failed to fetch ${this.resourceName}s`
            });
        }
    }

    /**
     * Get single resource by ID
     */
    async getById(req, res) {
        try {
            const resource = await this.model.findByPk(req.params.id);

            if (!resource) {
                return res.status(404).json({
                    success: false,
                    message: `${this.resourceName} not found`
                });
            }

            res.json({
                success: true,
                data: resource
            });
        } catch (error) {
            logger.error(`Error fetching ${this.resourceName}:`, error);
            res.status(500).json({
                success: false,
                message: `Failed to fetch ${this.resourceName}`
            });
        }
    }

    /**
     * Create new resource
     */
    async create(req, res) {
        try {
            const resource = await this.model.create(req.body);

            logger.info(`New ${this.resourceName} created by ${req.user?.email || 'unknown'}: ${resource.id}`);

            res.status(201).json({
                success: true,
                message: `${this.resourceName} created successfully`,
                data: resource
            });
        } catch (error) {
            logger.error(`Error creating ${this.resourceName}:`, error);

            // Better error messages for validation errors
            let errorMessage = error.message || `Failed to create ${this.resourceName}`;

            if (error.name === 'SequelizeValidationError') {
                const validationErrors = error.errors.map(e => `${e.path}: ${e.message}`);
                errorMessage = `Validation failed: ${validationErrors.join(', ')}`;
            } else if (error.name === 'SequelizeUniqueConstraintError') {
                errorMessage = `Duplicate value: ${error.errors[0].path} already exists`;
            } else if (error.name === 'SequelizeForeignKeyConstraintError') {
                errorMessage = `Invalid reference: ${error.fields} does not exist`;
            }

            res.status(400).json({
                success: false,
                message: errorMessage,
                errors: error.errors || []
            });
        }
    }

    /**
     * Update resource
     */
    async update(req, res) {
        try {
            const resource = await this.model.findByPk(req.params.id);

            if (!resource) {
                return res.status(404).json({
                    success: false,
                    message: `${this.resourceName} not found`
                });
            }

            await resource.update(req.body);

            logger.info(`${this.resourceName} updated by ${req.user.email}: ${resource.id}`);

            res.json({
                success: true,
                message: `${this.resourceName} updated successfully`,
                data: resource
            });
        } catch (error) {
            logger.error(`Error updating ${this.resourceName}:`, error);
            res.status(400).json({
                success: false,
                message: error.message || `Failed to update ${this.resourceName}`
            });
        }
    }

    /**
     * Delete resource
     */
    async delete(req, res) {
        try {
            const resource = await this.model.findByPk(req.params.id);

            if (!resource) {
                return res.status(404).json({
                    success: false,
                    message: `${this.resourceName} not found`
                });
            }

            await resource.destroy();

            logger.info(`${this.resourceName} deleted by ${req.user.email}: ${resource.id}`);

            res.json({
                success: true,
                message: `${this.resourceName} deleted successfully`
            });
        } catch (error) {
            logger.error(`Error deleting ${this.resourceName}:`, error);
            res.status(500).json({
                success: false,
                message: `Failed to delete ${this.resourceName}`
            });
        }
    }
}

module.exports = BaseController;
