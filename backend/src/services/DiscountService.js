const { SalesOrder, Quote, User, sequelize } = require('../models');
const logger = require('../config/logger');
const PermissionService = require('./PermissionService');

/**
 * Service de gestion des remises plafonnées
 * Conforme CDC : "Commercial : remise plafonnée, pas de livraison sans validation superviseur"
 * Phase 2: Refactored to use PermissionService (ABAC)
 */
class DiscountService {

    /**
     * Valide une remise selon les permissions utilisateur (ABAC)
     * @param {UUID} userId - ID de l'utilisateur appliquant la remise
     * @param {number} discountPercentage - Remise demandée en %
     * @param {number} orderAmount - Montant de la commande
     * @returns {Promise<{allowed: boolean, requiresApproval: boolean, reason?: string}>}
     */
    static async validateDiscount(userId, discountPercentage, orderAmount) {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                return { allowed: false, reason: 'Utilisateur introuvable' };
            }

            // Utiliser PermissionService pour vérifier la restriction 'maxDiscount'
            // checkRestriction retourne allowed: true si la valeur est <= limite
            const check = PermissionService.checkRestriction(user, 'sales', 'maxDiscount', discountPercentage);

            if (check.allowed) {
                return {
                    allowed: true,
                    requiresApproval: false,
                    ceiling: PermissionService.getRestrictions(user, 'sales').maxDiscount || 100
                };
            }

            // Si check.allowed est false, cela signifie que la remise dépasse le plafond autorisé pour l'utilisateur.
            // Cependant, cela ne veut pas dire que c'est interdit, mais que ça nécessite une approbation.
            // Sauf si l'utilisateur n'a pas du tout le droit de faire des remises (plafond 0).

            const ceiling = PermissionService.getRestrictions(user, 'sales').maxDiscount || 0;

            if (ceiling === 0) {
                return {
                    allowed: false,
                    requiresApproval: false,
                    reason: 'Vous n\'êtes pas autorisé à appliquer des remises'
                };
            }

            // Remise dépasse le plafond → nécessite approbation
            return {
                allowed: false, // Bloquant pour création directe
                requiresApproval: true, // Mais autorise la création en statut 'pending_approval'
                ceiling,
                reason: `Remise de ${discountPercentage}% dépasse votre plafond (${ceiling}%). Approbation requise.`
            };

        } catch (error) {
            logger.error('Error validating discount:', error);
            return {
                allowed: false,
                requiresApproval: false,
                reason: 'Erreur lors de la validation de la remise'
            };
        }
    }

    /**
     * Approuve une remise exceptionnelle (> plafond)
     */
    static async approveExceptionalDiscount(orderId, approverId, justification) {
        try {
            const user = await User.findByPk(approverId);

            // Vérifier via PermissionService si l'utilisateur a l'action 'approve_discount'
            const canApprove = PermissionService.hasAction(user, 'sales', 'approve_discount') ||
                PermissionService.hasAction(user, 'sales', 'approve_all');

            if (!canApprove) {
                throw new Error('Vous n\'avez pas les droits pour approuver des remises exceptionnelles');
            }

            // Mettre à jour la commande
            const order = await SalesOrder.findByPk(orderId);
            if (!order) {
                throw new Error('Commande introuvable');
            }

            await order.update({
                status: 'confirmed', // Approuvé -> Confirmé
                discountApprovedBy: approverId,
                discountApprovedAt: new Date(),
                discountJustification: justification
            });

            logger.info(`Exceptional discount approved: Order ${order.code} by ${user.email}`);

            return order;

        } catch (error) {
            logger.error('Error approving exceptional discount:', error);
            throw error;
        }
    }

    /**
     * Calcule le montant de la remise
     */
    static calculateDiscountAmount(subtotal, discountPercentage) {
        return (subtotal * discountPercentage) / 100;
    }

    /**
     * Log d'une remise exceptionnelle pour audit
     */
    static async logExceptionalDiscount(orderId, userId, discountPercentage, amount, approverId = null) {
        try {
            logger.warn(`EXCEPTIONAL DISCOUNT: Order ${orderId}, User ${userId}, Discount ${discountPercentage}%, Amount ${amount}€, Approver ${approverId || 'PENDING'}`);

            // Optionnel : Créer une entrée dans une table d'audit dédiée
            // await AuditLog.create({ ... });

        } catch (error) {
            logger.error('Error logging exceptional discount:', error);
        }
    }
}

module.exports = DiscountService;
