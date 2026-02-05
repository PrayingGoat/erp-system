/**
 * Service d'Audit de Sécurité
 * Enregistre toutes les actions sensibles dans une table immuable (append-only)
 */
const { AuditLog } = require('../../models');
const logger = require('../../config/logger');

class AuditService {
    /**
     * Enregistre une action dans le journal d'audit
     * @param {Object} params Paramètres de l'audit
     * @param {Object} params.user Utilisateur effectuant l'action (req.user)
     * @param {string} params.action Code de l'action (ex: 'purchase.order.create')
     * @param {string} params.resource Type de ressource (ex: 'PurchaseOrder')
     * @param {string|number} params.resourceId ID de la ressource
     * @param {Object} params.changes Détail des changements (old/new values)
     * @param {Object} params.metadata Métadonnées additionnelles (ip, userAgent...)
     * @param {string} params.status Statut de l'action (success, failure)
     * @param {string} params.errorMessage Message d'erreur si failure
     */
    static async log(params) {
        try {
            const {
                user, action, resource, resourceId,
                changes = {}, metadata = {},
                status = 'success', errorMessage = null
            } = params;

            // Si pas d'utilisateur (ex: système), on gère
            const userId = user ? user.id : null;
            const userEmail = user ? user.email : 'SYSTEM';
            const roleCode = user ? user.roleCode : 'SYSTEM';

            await AuditLog.create({
                userId,
                userEmail,
                roleCode,
                action,
                resource,
                resourceId: resourceId ? String(resourceId) : null,
                changes,
                metadata,
                status,
                errorMessage,
                timestamp: new Date()
            });

            // Log également dans la console/fichier pour redondance
            logger.info(`AUDIT: [${status}] ${userEmail} performed ${action} on ${resource}:${resourceId}`);

        } catch (error) {
            // L'échec de l'audit ne doit pas bloquer l'action métier, 
            // MAIS c'est une alerte de sécurité critique
            logger.error('CRITICAL: Failed to write audit log:', error);
            logger.error('Audit Payload:', JSON.stringify(params));
        }
    }

    /**
     * Wrapper pour logger une action réussie
     */
    static async logSuccess(user, action, resource, resourceId, changes = {}) {
        return this.log({
            user,
            action,
            resource,
            resourceId,
            changes,
            status: 'success'
        });
    }

    /**
     * Wrapper pour logger une action échouée (tentative non autorisée, erreur)
     */
    static async logFailure(user, action, resource, resourceId, error) {
        return this.log({
            user,
            action,
            resource,
            resourceId,
            status: 'failure',
            errorMessage: error.message || String(error)
        });
    }

    /**
     * Récupère l'historique d'une ressource
     */
    static async getResourceHistory(resource, resourceId) {
        return AuditLog.findAll({
            where: {
                resource,
                resourceId: String(resourceId)
            },
            order: [['timestamp', 'DESC']]
        });
    }
}

module.exports = AuditService;
