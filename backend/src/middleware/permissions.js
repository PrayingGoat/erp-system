const logger = require('../config/logger');
const PermissionService = require('../services/PermissionService');

/**
 * Middleware pour vérifier qu'un utilisateur a une action spécifique
 * Phase 2: Account-based permission system
 * 
 * @param {string} module - Module name (purchases, sales, stock, etc.)
 * @param {string} action - Action name (view, create, approve, etc.)
 * @returns {Function} Express middleware
 */
const requireAction = (module, action) => {
    return (req, res, next) => {
        const user = req.user;

        // Vérifier que l'utilisateur est authentifié
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        // Vérifier que l'utilisateur a des permissions
        if (!user.permissions || Object.keys(user.permissions).length === 0) {
            logger.warn(`User ${user.email} has no permissions assigned`);
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        // Vérifier l'action spécifique
        const hasPermission = PermissionService.hasAction(user, module, action);

        if (!hasPermission) {
            logger.warn(`User ${user.email} denied action: ${module}.${action}`);
            return res.status(403).json({
                success: false,
                message: 'Action non autorisée'
            });
        }

        // Ajouter les restrictions au request pour utilisation dans les controllers
        req.userRestrictions = PermissionService.getRestrictions(user, module);

        logger.debug(`User ${user.email} granted action: ${module}.${action}`);
        next();
    };
};

/**
 * Middleware pour vérifier qu'un utilisateur a AU MO INS UNE des actions données
 * @param {string} module - Module name
 * @param {string[]} actions - Array of action names
 * @returns {Function} Express middleware
 */
const requireAnyAction = (module, actions) => {
    return (req, res, next) => {
        const user = req.user;

        if (!user || !user.permissions) {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        const hasAny = actions.some(action =>
            PermissionService.hasAction(user, module, action)
        );

        if (!hasAny) {
            logger.warn(`User ${user.email} missing any of: ${module}.[${actions.join(', ')}]`);
            return res.status(403).json({
                success: false,
                message: 'Action non autorisée'
            });
        }

        req.userRestrictions = PermissionService.getRestrictions(user, module);
        next();
    };
};

/**
 * Helper: Vérifie une restriction dans un controller
 * À utiliser dans les controllers pour valider les restrictions ABAC
 * 
 * @param {Object} req - Express request
 * @param {string} module - Module name
 * @param {string} restrictionKey - Restriction key (maxAmount, maxDiscount, etc.)
 * @param {*} value - Value to check
 * @returns {Object} { allowed: boolean, reason: string }
 */
const checkRestriction = (req, module, restrictionKey, value) => {
    return PermissionService.checkRestriction(req.user, module, restrictionKey, value);
};

module.exports = {
    requireAction,
    requireAnyAction,
    checkRestriction
};
