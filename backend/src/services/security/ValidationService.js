/**
 * Service de Double Validation
 * Gère les demandes d'approbation pour les opérations sensibles
 */
const { ValidationRequest, User, AuditLog } = require('../../models');
const logger = require('../../config/logger');

class ValidationService {
    /**
     * Crée une demande de validation pour une opération
     * @param {Object} params - Paramètres de la demande
     * @param {string} params.operationType - Type d'opération (ex: 'purchase.order.cancel')
     * @param {string} params.resource - Ressource (ex: 'PurchaseOrder')
     * @param {string} params.resourceId - ID de la ressource
     * @param {Object} params.data - Données de l'opération
     * @param {Object} params.user - Utilisateur demandeur
     * @param {Array} params.allowedValidators - Liste optionnelle des rôles/utilisateurs autorisés
     * @param {Date} params.expiresAt - Date d'expiration optionnelle
     */
    static async createRequest({ operationType, resource, resourceId, data, user, allowedValidators = [], expiresAt = null }) {
        try {
            // Créer la demande
            const request = await ValidationRequest.create({
                operationType,
                resource,
                resourceId,
                data,
                requestedBy: user.id,
                status: 'pending',
                allowedValidators: JSON.stringify(allowedValidators),
                expiresAt: expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h par défaut
                priority: data.priority || 'normal'
            });

            logger.info(`Validation Request created: ${operationType} on ${resource}:${resourceId} by ${user.email}`);

            return request;
        } catch (error) {
            logger.error('Error creating validation request:', error);
            throw error;
        }
    }

    /**
     * Approuve une demande de validation
     */
    static async approve(requestId, validatorUser, comment = '') {
        try {
            const request = await ValidationRequest.findByPk(requestId);
            if (!request) throw new Error('Demande de validation non trouvée');
            if (request.status !== 'pending') throw new Error('Cette demande n\'est plus en attente');

            // Mise à jour de la demande
            await request.update({
                status: 'approved',
                validatedBy: validatorUser.id,
                validatedAt: new Date(),
                validatorComment: comment
            });

            logger.info(`Validation Request approved: ${request.operationType} by ${validatorUser.email}`);

            return request;
        } catch (error) {
            logger.error('Error approving validation request:', error);
            throw error;
        }
    }

    /**
     * Rejette une demande de validation
     */
    static async reject(requestId, validatorUser, comment = '') {
        try {
            const request = await ValidationRequest.findByPk(requestId);
            if (!request) throw new Error('Demande de validation non trouvée');
            if (request.status !== 'pending') throw new Error('Cette demande n\'est plus en attente');

            await request.update({
                status: 'rejected',
                validatedBy: validatorUser.id,
                validatedAt: new Date(),
                validatorComment: comment
            });

            logger.info(`Validation Request rejected: ${request.operationType} by ${validatorUser.email}`);

            return request;
        } catch (error) {
            logger.error('Error rejecting validation request:', error);
            throw error;
        }
    }

    /**
     * Vérifie si une opération nécessite une validation
     * basée sur la configuration du rôle de l'utilisateur
     */
    static async requiresValidation(user, operationType) {
        // Cette logique est normalement gérée par le middleware d'autorisation
        // mais cette méthode permet une vérification programmatique
        const { ROLES } = require('../../config/security/roles.config');
        const role = ROLES[user.roleCode];

        if (!role || !role.requiresDoubleValidation) return false;

        return role.requiresDoubleValidation.includes(operationType);
    }

    /**
     * Liste les demandes en attente pour un utilisateur (en fonction de son rôle)
     */
    static async getPendingRequests(user) {
        try {
            // Pour l'instant on retourne tout pour les admins, 
            // ou les demandes où l'utilisateur fait partie des allowedValidators
            const where = { status: 'pending' };

            // Logique de filtrage par rôle à affiner
            const requests = await ValidationRequest.findAll({
                where,
                include: [
                    { model: User, as: 'requester', attributes: ['firstName', 'lastName', 'email'] }
                ],
                order: [['createdAt', 'DESC']]
            });

            return requests;
        } catch (error) {
            logger.error('Error fetching pending validation requests:', error);
            throw error;
        }
    }
}

module.exports = ValidationService;
