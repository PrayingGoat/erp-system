const { Inventory, InventoryLine, StockLevel, StockMovement, Article, User, Role, sequelize } = require('../models');
const logger = require('../config/logger');

/**
 * Service de gestion des inventaires
 * Conforme CDC : workflow complet avec règle compteur ≠ valideur
 */
class InventoryService {
    // Seuils pour approbation d'ajustements importants
    static ADJUSTMENT_APPROVAL_THRESHOLDS = {
        VALUE: 5000,           // Écart valeur > 5000€
        PERCENTAGE: 10,        // Écart % > 10%
        QUANTITY_ABSOLUTE: 100 // Écart quantité > 100 unités
    };

    /**
     * Crée une session d'inventaire
     */
    static async createSession(type, warehouseId, siteId, description, userId) {
        try {
            // Générer code automatique
            const code = `INV-${Date.now()}`;

            const inventory = await Inventory.create({
                code,
                type,
                warehouseId,
                siteId,
                description,
                status: 'draft',
                createdBy: userId
            });

            logger.info(`Inventory session created: ${inventory.code} by user ${userId}`);
            return inventory;

        } catch (error) {
            logger.error('Error creating inventory session:', error);
            throw error;
        }
    }

    /**
     * Démarre le comptage - FIGE le stock théorique
     */
    static async startCounting(inventoryId, userId) {
        const t = await sequelize.transaction();

        try {
            const inventory = await Inventory.findByPk(inventoryId, { transaction: t });

            if (!inventory) {
                throw new Error('Inventaire introuvable');
            }

            if (inventory.status !== 'draft') {
                throw new Error(`Impossible de démarrer le comptage (statut: ${inventory.status})`);
            }

            // 1. Récupérer tous les stock levels du warehouse concerné
            const stockLevels = await StockLevel.findAll({
                where: { warehouseId: inventory.warehouseId },
                include: [Article],
                transaction: t
            });

            if (stockLevels.length === 0) {
                throw new Error('Aucun stock à inventorier dans ce dépôt');
            }

            // 2. Créer les lignes avec stock théorique FIGÉ
            const lines = [];
            for (const sl of stockLevels) {
                lines.push({
                    inventoryId: inventory.id,
                    articleId: sl.articleId,
                    locationId: sl.locationId,
                    batchNumber: sl.batchNumber,
                    serialNumber: sl.serialNumber,
                    quantityExpected: parseFloat(sl.quantityOnHand), // FIGE le stock actuel
                    quantityCounted: null // À remplir pendant comptage
                });
            }

            await InventoryLine.bulkCreate(lines, { transaction: t });

            // 3. Mettre à jour l'inventaire
            await inventory.update({
                status: 'in_progress',
                countedBy: userId,
                countedAt: new Date(),
                startDate: new Date()
            }, { transaction: t });

            await t.commit();

            logger.info(`Inventory counting started: ${inventory.code} - ${lines.length} articles frozen`);

            return {
                inventory,
                linesCreated: lines.length
            };

        } catch (error) {
            await t.rollback();
            logger.error('Error starting counting:', error);
            throw error;
        }
    }

    /**
     * Enregistre un comptage
     */
    static async recordCount(inventoryId, articleId, quantityCounted, userId, locationId = null) {
        try {
            const inventory = await Inventory.findByPk(inventoryId);

            if (!inventory || inventory.status !== 'in_progress') {
                throw new Error('Inventaire non en cours de comptage');
            }

            const whereClause = { inventoryId, articleId };
            if (locationId) whereClause.locationId = locationId;

            const line = await InventoryLine.findOne({ where: whereClause });

            if (!line) {
                throw new Error('Ligne d\'inventaire introuvable');
            }

            await line.update({
                quantityCounted,
                countedBy: userId,
                countedAt: new Date()
            });

            logger.info(`Count recorded: Inventory ${inventoryId}, Article ${articleId}, Counted: ${quantityCounted}`);

            return line;

        } catch (error) {
            logger.error('Error recording count:', error);
            throw error;
        }
    }

    /**
     * Vérifie si un utilisateur peut valider un inventaire
     * RÈGLE CRITIQUE : Compteur ≠ Valideur
    */
    static async canValidate(validatorId, inventoryId) {
        try {
            const inventory = await Inventory.findByPk(inventoryId);

            if (!inventory) {
                return { allowed: false, reason: 'Inventaire introuvable' };
            }

            if (inventory.status !== 'in_progress') {
                return { allowed: false, reason: `Statut invalide: ${inventory.status}` };
            }

            // RÈGLE CDC : Le compteur ne peut pas valider son propre inventaire
            if (inventory.countedBy === validatorId) {
                return {
                    allowed: false,
                    reason: 'Règle de séparation des tâches : le compteur ne peut pas valider son propre inventaire'
                };
            }

            // Vérifier que l'utilisateur a le bon rôle
            const user = await User.findByPk(validatorId, {
                include: [{ model: Role, through: { attributes: [] } }]
            });

            const validationRoles = ['CHEF_MAGASIN', 'CONTROLEUR', 'DAF', 'ADMIN_SYSTEM'];
            const hasValidationRole = user.Roles && user.Roles.some(r => validationRoles.includes(r.code));

            if (!hasValidationRole) {
                return {
                    allowed: false,
                    reason: `Rôle insuffisant. Rôles autorisés: ${validationRoles.join(', ')}`
                };
            }

            return { allowed: true };

        } catch (error) {
            logger.error('Error checking validation rights:', error);
            return { allowed: false, reason: 'Erreur lors de la vérification' };
        }
    }

    /**
     * Valide l'inventaire et génère les ajustements automatiques
     */
    static async validateInventory(inventoryId, validatorId) {
        const t = await sequelize.transaction();

        try {
            const ValuationService = require('./ValuationService');

            // 1. Vérifier période clôturée
            const inventory = await Inventory.findByPk(inventoryId, { transaction: t });
            if (!inventory) throw new Error('Inventaire introuvable');
            await ValuationService.validateMovementDate(inventory.countedAt || new Date());

            // 2. Vérifier droits de validation
            const canValidate = await this.canValidate(validatorId, inventoryId);
            if (!canValidate.allowed) {
                throw new Error(canValidate.reason);
            }

            // 2. Récupérer toutes les lignes avec écarts
            const lines = await InventoryLine.findAll({
                where: { inventoryId },
                include: [Article],
                transaction: t
            });

            const adjustments = [];
            let totalAdjustmentValue = 0;
            let totalExpectedValue = 0;

            // 3. Générer ajustements pour chaque écart
            for (const line of lines) {
                const diff = parseFloat(line.difference);

                if (diff !== 0) {
                    const article = line.Article;
                    const adjustmentValue = Math.abs(diff * (article.averageCost || 0));
                    totalAdjustmentValue += adjustmentValue;

                    // Créer mouvement de stock
                    const movement = await StockMovement.create({
                        code: `ADJ-${Date.now()}-${article.id.substring(0, 8)}`,
                        movementType: diff > 0 ? 'adjustment_pos' : 'adjustment_neg',
                        movementDate: new Date(),
                        documentType: 'inventory',
                        documentId: inventoryId,
                        documentRef: inventory.code,
                        siteId: inventory.siteId,
                        warehouseId: inventory.warehouseId,
                        locationId: line.locationId,
                        articleId: line.articleId,
                        batchNumber: line.batchNumber,
                        serialNumber: line.serialNumber,
                        quantity: diff,
                        unitCost: article.averageCost || 0,
                        totalCost: diff * (article.averageCost || 0),
                        createdBy: validatorId
                    }, { transaction: t });

                    //4. Mettre à jour stock_levels
                    await StockLevel.increment('quantityOnHand', {
                        by: diff,
                        where: {
                            warehouseId: inventory.warehouseId,
                            articleId: line.articleId,
                            locationId: line.locationId
                        },
                        transaction: t
                    });

                    adjustments.push({
                        article: article.name,
                        expected: line.quantityExpected,
                        counted: line.quantityCounted,
                        difference: diff,
                        value: adjustmentValue
                    });
                }

                totalExpectedValue += parseFloat(line.quantityExpected) * (line.Article.averageCost || 0);
            }

            // 5. Vérifier si approbation nécessaire
            const percentageDiff = (totalAdjustmentValue / totalExpectedValue) * 100;
            const requiresApproval =
                totalAdjustmentValue > this.ADJUSTMENT_APPROVAL_THRESHOLDS.VALUE ||
                percentageDiff > this.ADJUSTMENT_APPROVAL_THRESHOLDS.PERCENTAGE;

            // 6. Mettre à jour inventaire
            await inventory.update({
                status: requiresApproval ? 'validated' : 'adjusted',
                validatedBy: validatorId,
                validatedAt: new Date(),
                endDate: new Date(),
                requiresApproval
            }, { transaction: t });

            await t.commit();

            logger.info(`Inventory validated: ${inventory.code} - ${adjustments.length} adjustments created. Requires approval: ${requiresApproval}`);

            return {
                inventory,
                adjustments,
                totalAdjustmentValue,
                percentageDiff: percentageDiff.toFixed(2),
                requiresApproval
            };

        } catch (error) {
            await t.rollback();
            logger.error('Error validating inventory:', error);
            throw error;
        }
    }

    /**
     * Approuve les ajustements d'inventaire (si seuil dépassé)
     */
    static async approveAdjustments(inventoryId, approverId) {
        try {
            const inventory = await Inventory.findByPk(inventoryId);

            if (!inventory || inventory.status !== 'validated' || !inventory.requiresApproval) {
                throw new Error('Inventaire non en attente d\'approbation');
            }

            // Vérifier rôle approbateur
            const user = await User.findByPk(approverId, {
                include: [{ model: Role, through: { attributes: [] } }]
            });

            const approverRoles = ['CONTROLEUR', 'DAF', 'DIRECTEUR_GENERAL'];
            const hasApproverRole = user.Roles && user.Roles.some(r => approverRoles.includes(r.code));

            if (!hasApproverRole) {
                throw new Error(`Rôle insuffisant. Rôles autorisés: ${approverRoles.join(', ')}`);
            }

            await inventory.update({
                status: 'adjusted'
            });

            logger.info(`Inventory adjustments approved: ${inventory.code} by ${approverId}`);

            return inventory;

        } catch (error) {
            logger.error('Error approving adjustments:', error);
            throw error;
        }
    }
}

module.exports = InventoryService;
