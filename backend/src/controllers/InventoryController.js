const BaseController = require('./BaseController');
const { Inventory, InventoryLine, Article, User } = require('../models');
const InventoryService = require('../services/InventoryService');
const logger = require('../config/logger');

class InventoryController extends BaseController {
    constructor() {
        super(Inventory, 'Inventory');
    }

    /**
     * Create inventory session
     */
    async create(req, res) {
        try {
            const { type, warehouseId, siteId, description } = req.body;

            const inventory = await InventoryService.createSession(
                type || 'annual',
                warehouseId,
                siteId,
                description,
                req.user.id
            );

            res.status(201).json({
                success: true,
                message: 'Session d\'inventaire créée',
                data: inventory
            });

        } catch (error) {
            logger.error('Error creating inventory:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Start counting - freeze theoretical stock
     */
    async startCounting(req, res) {
        try {
            const result = await InventoryService.startCounting(
                req.params.id,
                req.user.id
            );

            res.json({
                success: true,
                message: `Comptage démarré - ${result.linesCreated} articles figés`,
                data: result
            });

        } catch (error) {
            logger.error('Error starting counting:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Record individual count
     */
    async recordCount(req, res) {
        try {
            const { articleId, quantityCounted, locationId } = req.body;

            const line = await InventoryService.recordCount(
                req.params.id,
                articleId,
                quantityCounted,
                req.user.id,
                locationId
            );

            res.json({
                success: true,
                message: 'Comptage enregistré',
                data: line
            });

        } catch (error) {
            logger.error('Error recording count:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Validate inventory and generate adjustments
     */
    async validate(req, res) {
        try {
            // Check validation rights
            const canValidate = await InventoryService.canValidate(req.user.id, req.params.id);

            if (!canValidate.allowed) {
                return res.status(403).json({
                    success: false,
                    message: canValidate.reason
                });
            }

            // Validate and create adjustments
            const result = await InventoryService.validateInventory(req.params.id, req.user.id);

            res.json({
                success: true,
                message: result.requiresApproval
                    ? 'Inventaire validé - Approbation requise (écarts importants)'
                    : 'Inventaire validé et ajustements appliqués',
                data: result
            });

        } catch (error) {
            logger.error('Error validating inventory:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Approve adjustments (for large discrepancies)
     */
    async approve(req, res) {
        try {
            const inventory = await InventoryService.approveAdjustments(
                req.params.id,
                req.user.id
            );

            res.json({
                success: true,
                message: 'Ajustements approuvés',
                data: inventory
            });

        } catch (error) {
            logger.error('Error approving adjustments:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Get inventory with lines
     */
    async getById(req, res) {
        try {
            const inventory = await Inventory.findByPk(req.params.id, {
                include: [
                    {
                        model: InventoryLine,
                        as: 'lines',
                        include: [{ model: Article, attributes: ['code', 'name', 'averageCost'] }]
                    },
                    { model: User, as: 'creator', attributes: ['firstName', 'lastName'] },
                    { model: User, as: 'counter', attributes: ['firstName', 'lastName'] },
                    { model: User, as: 'validator', attributes: ['firstName', 'lastName'] }
                ]
            });

            if (!inventory) {
                return res.status(404).json({ success: false, message: 'Inventaire introuvable' });
            }

            res.json({ success: true, data: inventory });

        } catch (error) {
            logger.error('Error fetching inventory:', error);
            res.status(500).json({ success: false, message: 'Erreur serveur' });
        }
    }
}

module.exports = new InventoryController();
