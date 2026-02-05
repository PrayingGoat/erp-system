const BaseController = require('./BaseController');
const { Article, Category, Unit } = require('../models');
const logger = require('../config/logger');

class ArticleController extends BaseController {
    constructor() {
        super(Article, 'Article');
    }

    /**
     * Override create to handle minimal article data
     */
    async create(req, res) {
        try {
            logger.info(`=== ARTICLE CREATION REQUEST ===`);
            logger.info(`Code: ${req.body.code || req.body.codeArticle}`);
            logger.info(`Name: ${req.body.name || req.body.reference}`);
            logger.info(`Full body keys: ${Object.keys(req.body).join(', ')}`);

            // Préparer les données avec mapping robuste pour le frontend
            const articleData = {
                // Mapping: codeArticle -> code
                code: req.body.code || req.body.codeArticle || `ART-${Date.now()}`,

                // Mapping: reference/designation -> name
                name: req.body.name || req.body.reference || req.body.designation || 'Article sans nom',

                description: req.body.description || '',
                type: req.body.type || 'stock',

                // Mapping: prixDeVente/salePrice -> basePrice
                basePrice: parseFloat(req.body.basePrice || req.body.prixDeVente || req.body.sellPrice || req.body.salePrice || 0),

                // Mapping: prixAchat/purchasePrice -> standardCost (Prix de référence)
                standardCost: parseFloat(req.body.standardCost || req.body.prixAchat || req.body.purchasePrice || 0),

                // Mapping: stockMin -> minStockLevel
                minStockLevel: parseFloat(req.body.minStockLevel || req.body.stockMin || 0),

                // Mapping: stockMax -> maxStockLevel
                maxStockLevel: parseFloat(req.body.maxStockLevel || req.body.stockMax || 0),

                // Mapping: reorderPoint -> reorderPoint
                reorderPoint: parseFloat(req.body.reorderPoint || 0),

                categoryId: req.body.categoryId || null,
                baseUnitId: req.body.baseUnitId || null,
                purchaseUnitId: req.body.purchaseUnitId || null,
                salesUnitId: req.body.salesUnitId || null,
                manageBatch: req.body.manageBatch === true || req.body.manageBatch === 'true',
                manageExpiration: req.body.manageExpiration === true || req.body.manageExpiration === 'true',
                isActive: true
            };

            // Si baseUnitId n'est pas fourni, chercher unité par défaut
            if (!articleData.baseUnitId) {
                const defaultUnit = await Unit.findOne({
                    where: { code: 'UNIT' }
                });

                if (defaultUnit) {
                    articleData.baseUnitId = defaultUnit.id;
                    logger.info(`Using default unit: ${defaultUnit.code}`);
                } else {
                    logger.warn('No default unit found - creating article without unit');
                }
            }

            logger.info(`Creating article with data:`, JSON.stringify(articleData, null, 2));

            const resource = await this.model.create(articleData);

            logger.info(`Article created successfully: ${resource.code} (${resource.id})`);

            res.status(201).json({
                success: true,
                message: 'Article créé avec succès',
                data: resource
            });

        } catch (error) {
            logger.error(`Error creating article:`, error);
            logger.error(`Error stack:`, error.stack);

            let errorMessage = error.message || 'Échec de création de l\'article';

            if (error.name === 'SequelizeValidationError') {
                const validationErrors = error.errors.map(e => `${e.path}: ${e.message}`);
                errorMessage = `Erreur de validation: ${validationErrors.join(', ')}`;
                logger.error(`Validation errors:`, validationErrors);
            } else if (error.name === 'SequelizeUniqueConstraintError') {
                errorMessage = `Valeur dupliquée: ${error.errors[0].path} existe déjà`;
            } else if (error.name === 'SequelizeForeignKeyConstraintError') {
                errorMessage = `Référence invalide: ${error.fields} n'existe pas`;
            }

            res.status(400).json({
                success: false,
                message: errorMessage,
                errors: error.errors || [],
                details: error.message
            });
        }
    }

    /**
     * Override getAll to include associations
     */
    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;

            const { rows, count } = await this.model.findAndCountAll({
                limit,
                offset,
                where: req.filterQuery || {},
                include: [
                    { model: Category, attributes: ['id', 'name', 'code'] },
                    { model: Unit, as: 'baseUnit', attributes: ['id', 'name', 'code'] }
                ],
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
            logger.error(`Error fetching articles:`, error);
            res.status(500).json({
                success: false,
                message: `Failed to fetch articles`
            });
        }
    }

    /**
     * Override update to handle field mapping
     */
    async update(req, res) {
        try {
            const { id } = req.params;
            const resource = await this.model.findByPk(id);

            if (!resource) {
                return res.status(404).json({
                    success: false,
                    message: `${this.resourceName} not found`
                });
            }

            logger.info(`=== ARTICLE UPDATE REQUEST ===`);
            logger.info(`Updating Article ${id}`);
            logger.info(`Full body keys: ${Object.keys(req.body).join(', ')}`);

            // Prepare update data with robust mapping (same as create)
            const updateData = {};

            // Map fields if they are present in the request
            if (req.body.code || req.body.codeArticle) updateData.code = req.body.code || req.body.codeArticle;
            if (req.body.name || req.body.reference || req.body.designation) updateData.name = req.body.name || req.body.reference || req.body.designation;
            if (req.body.description !== undefined) updateData.description = req.body.description;
            if (req.body.type) updateData.type = req.body.type;

            // Numeric fields mapping
            if (req.body.basePrice || req.body.prixDeVente || req.body.sellPrice || req.body.salePrice !== undefined) {
                updateData.basePrice = parseFloat(req.body.basePrice || req.body.prixDeVente || req.body.sellPrice || req.body.salePrice || 0);
            }

            if (req.body.standardCost || req.body.prixAchat || req.body.purchasePrice !== undefined) {
                updateData.standardCost = parseFloat(req.body.standardCost || req.body.prixAchat || req.body.purchasePrice || 0);
            }

            if (req.body.minStockLevel !== undefined || req.body.stockMin !== undefined) {
                updateData.minStockLevel = parseFloat(req.body.minStockLevel || req.body.stockMin || 0);
            }

            if (req.body.maxStockLevel !== undefined || req.body.stockMax !== undefined) {
                updateData.maxStockLevel = parseFloat(req.body.maxStockLevel || req.body.stockMax || 0);
            }

            if (req.body.reorderPoint !== undefined) {
                updateData.reorderPoint = parseFloat(req.body.reorderPoint || 0);
            }

            // Foreign keys
            if (req.body.categoryId) updateData.categoryId = req.body.categoryId;
            if (req.body.baseUnitId) updateData.baseUnitId = req.body.baseUnitId;
            if (req.body.purchaseUnitId) updateData.purchaseUnitId = req.body.purchaseUnitId;
            if (req.body.salesUnitId) updateData.salesUnitId = req.body.salesUnitId;
            if (req.body.manageBatch !== undefined) updateData.manageBatch = req.body.manageBatch === true || req.body.manageBatch === 'true';
            if (req.body.manageExpiration !== undefined) updateData.manageExpiration = req.body.manageExpiration === true || req.body.manageExpiration === 'true';
            if (req.body.isActive !== undefined) updateData.isActive = req.body.isActive;

            await resource.update(updateData);

            logger.info(`Article updated successfully: ${resource.code}`);

            res.json({
                success: true,
                message: `${this.resourceName} updated successfully`,
                data: resource
            });

        } catch (error) {
            logger.error(`Error updating ${this.resourceName}:`, error);
            res.status(400).json({
                success: false,
                message: error.message || `Failed to update ${this.resourceName}`,
                errors: error.errors || []
            });
        }
    }

    /**
     * Override getById to include associations
     */
    async getById(req, res) {
        try {
            const resource = await this.model.findByPk(req.params.id, {
                include: [
                    { model: Category, attributes: ['id', 'name', 'code'] },
                    { model: Unit, as: 'baseUnit', attributes: ['id', 'name', 'code'] },
                    { model: Unit, as: 'purchaseUnit', attributes: ['id', 'name', 'code'] },
                    { model: Unit, as: 'salesUnit', attributes: ['id', 'name', 'code'] }
                ]
            });

            if (!resource) {
                return res.status(404).json({
                    success: false,
                    message: `Article not found`
                });
            }

            res.json({
                success: true,
                data: resource
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: `Failed to fetch article`
            });
        }
    }
}

module.exports = new ArticleController();
