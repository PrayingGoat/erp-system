const { PurchaseRequest, PurchaseOrder, User } = require('../models');
const logger = require('../config/logger');

/**
 * Service centralisant la logique d'approbation multi-niveaux
 * Conforme au cahier des charges : N1/N2/N3 selon seuils + créateur≠approbateur
 */
class ApprovalService {
    // Seuils d'approbation selon CDC
    static APPROVAL_THRESHOLDS = {
        N1: {
            max: 10000,
            roles: ['APPROBATEUR_N1', 'APPROBATEUR_N2', 'APPROBATEUR_N3', 'DAF', 'DIRECTEUR_GENERAL']
        },
        N2: {
            max: 50000,
            roles: ['APPROBATEUR_N2', 'APPROBATEUR_N3', 'DAF', 'DIRECTEUR_GENERAL']
        },
        N3: {
            max: 100000,
            roles: ['APPROBATEUR_N3', 'DAF', 'DIRECTEUR_GENERAL']
        },
        UNLIMITED: {
            max: Infinity,
            roles: ['DAF', 'DIRECTEUR_GENERAL']
        }
    };

    /**
     * Détermine le niveau d'approbation requis selon le montant
     */
    static getRequiredApprovalLevel(amount) {
        if (amount <= this.APPROVAL_THRESHOLDS.N1.max) return 'N1';
        if (amount <= this.APPROVAL_THRESHOLDS.N2.max) return 'N2';
        if (amount <= this.APPROVAL_THRESHOLDS.N3.max) return 'N3';
        return 'UNLIMITED';
    }

    /**
     * Vérifie si un utilisateur peut approuver un document
     * @param {UUID} userId - ID de l'utilisateur souhaitant approuver
     * @param {UUID} documentId - ID du document (DA ou BC)
     * @param {string} documentType - 'purchase_request' ou 'purchase_order'
     * @returns {Promise<{allowed: boolean, reason?: string, level?: string}>}
     */
    static async canApprove(userId, documentId, documentType) {
        try {
            const PermissionService = require('./PermissionService');

            // 1. Récupérer le document
            const Model = documentType === 'purchase_request' ? PurchaseRequest : PurchaseOrder;
            const document = await Model.findByPk(documentId);

            if (!document) {
                return { allowed: false, reason: 'Document introuvable' };
            }

            // 2. Vérifier le statut
            if (document.status !== 'pending_approval') {
                return {
                    allowed: false,
                    reason: `Le document ne peut être approuvé (statut actuel: ${document.status})`
                };
            }

            // 3. Récupérer l'utilisateur avec ses permissions
            const user = await User.findByPk(userId);
            if (!user) {
                return { allowed: false, reason: 'Utilisateur introuvable' };
            }

            // 4. RÈGLE CRITIQUE : Créateur ≠ Approbateur (sauf si explicitement autorisé)
            const creatorId = documentType === 'purchase_request' ? document.requesterId : document.buyerId;
            const canApproveOwn = PermissionService.checkRestriction(user, 'purchases', 'canApproveOwn', true);

            if (creatorId === userId && !canApproveOwn.allowed) {
                return {
                    allowed: false,
                    reason: 'Règle de séparation des tâches : vous ne pouvez pas approuver votre propre document'
                };
            }

            // 5. Déterminer le montant pour validation des seuils
            const amount = parseFloat(documentType === 'purchase_request' ? document.totalAmountEstimated : document.totalAmount) || 0;

            // 6. Vérifier les restrictions de montant (ABAC)
            const minCheck = PermissionService.checkRestriction(user, 'purchases', 'minAmountToApprove', amount);
            if (!minCheck.allowed) return minCheck;

            const maxCheck = PermissionService.checkRestriction(user, 'purchases', 'maxAmountToApprove', amount);
            if (!maxCheck.allowed) return maxCheck;

            // 7. Déterminer le niveau requis selon le montant global du CDC
            // N1: <= 10k, N2: <= 50k, N3: > 50k
            let requiredAction = 'approve_n1';
            let levelLabel = 'Niveau 1 (Chef de service)';

            if (amount > 10000 && amount <= 50000) {
                requiredAction = 'approve_n2';
                levelLabel = 'Niveau 2 (Manager)';
            } else if (amount > 50000) {
                requiredAction = 'approve_n3';
                levelLabel = 'Niveau 3 (Direction)';
            }

            // 8. Vérifier si l'utilisateur a l'action requise (ou approve_all)
            const hasAction = PermissionService.hasAction(user, 'purchases', requiredAction) ||
                PermissionService.hasAction(user, 'purchases', 'approve_all');

            if (!hasAction) {
                return {
                    allowed: false,
                    reason: `Action non autorisée. Ce montant (${amount}€) nécessite une validation ${levelLabel}.`,
                    level: levelLabel
                };
            }

            // ✅ Toutes les vérifications passées
            return {
                allowed: true,
                level: levelLabel,
                amount: amount
            };

        } catch (error) {
            logger.error('Error in canApprove:', error);
            return { allowed: false, reason: 'Erreur lors de la vérification des droits' };
        }
    }

    /**
     * Approuve un document
     */
    static async approve(userId, documentId, documentType, comment = null) {
        // Double vérification
        const canApprove = await this.canApprove(userId, documentId, documentType);
        if (!canApprove.allowed) {
            throw new Error(canApprove.reason);
        }

        const Model = documentType === 'purchase_request' ? PurchaseRequest : PurchaseOrder;
        const document = await Model.findByPk(documentId);

        await document.update({
            status: 'approved',
            approverId: userId,
            approvalDate: new Date(),
            rejectionReason: null
        });

        logger.info(`${documentType} approved: ${document.code} by user ${userId} (level: ${canApprove.level})`);

        return document;
    }

    /**
     * Rejette un document
     */
    static async reject(userId, documentId, documentType, reason) {
        if (!reason || reason.trim().length === 0) {
            throw new Error('Une raison de rejet est obligatoire');
        }

        // Vérifier que l'user a le droit d'approuver = droit de rejeter
        const canApprove = await this.canApprove(userId, documentId, documentType);
        if (!canApprove.allowed) {
            throw new Error(canApprove.reason);
        }

        const Model = documentType === 'purchase_request' ? PurchaseRequest : PurchaseOrder;
        const document = await Model.findByPk(documentId);

        await document.update({
            status: 'rejected',
            approverId: userId,
            approvalDate: new Date(),
            rejectionReason: reason
        });

        logger.info(`${documentType} rejected: ${document.code} by user ${userId}. Reason: ${reason}`);

        return document;
    }
}

module.exports = ApprovalService;
