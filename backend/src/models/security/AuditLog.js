const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/sequelize');

/**
 * Modèle de Journal d'Audit IMMUABLE
 * 
 * Table append-only (ajout uniquement) pour traçabilité complète.
 * Aucune modification ni suppression possible.
 */
const AuditLog = sequelize.define('AuditLog', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
        comment: 'Utilisateur qui a effectué l\'action'
    },

    userEmail: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'user_email',
        comment: 'Email de l\'utilisateur (dénormalisé pour traçabilité)'
    },

    roleCode: {
        type: DataTypes.STRING(50),
        allowNull: true,
        field: 'role_code',
        comment: 'Rôle de l\'utilisateur au moment de l\'action'
    },

    action: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Action effectuée (ex: create, update, delete, approve)'
    },

    resource: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Type de ressource (ex: purchase.order, sales.order)'
    },

    resourceId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'resource_id',
        comment: 'ID de la ressource affectée'
    },

    resourceIdentifier: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'resource_identifier',
        comment: 'Identifiant métier de la ressource (ex: numéro de commande)'
    },

    changes: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Détails des modifications (avant/après)',
        defaultValue: {}
    },

    metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Métadonnées supplémentaires (contexte, raison, etc.)',
        defaultValue: {}
    },

    ipAddress: {
        type: DataTypes.STRING(45),
        allowNull: true,
        field: 'ip_address',
        comment: 'Adresse IP de l\'utilisateur'
    },

    userAgent: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'user_agent',
        comment: 'User agent du navigateur'
    },

    delegationId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'delegation_id',
        comment: 'ID de la délégation si action effectuée sous délégation'
    },

    status: {
        type: DataTypes.ENUM('success', 'failure', 'pending'),
        allowNull: false,
        defaultValue: 'success',
        comment: 'Statut de l\'action'
    },

    errorMessage: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'error_message',
        comment: 'Message d\'erreur si status=failure'
    },

    timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        comment: 'Date et heure exacte de l\'action'
    }
}, {
    tableName: 'audit_logs',
    timestamps: false, // Pas de createdAt/updatedAt, on utilise timestamp
    underscored: true,
    paranoid: false,   // Pas de soft delete
    indexes: [
        {
            fields: ['user_id']
        },
        {
            fields: ['resource', 'resource_id']
        },
        {
            fields: ['action']
        },
        {
            fields: ['timestamp']
        },
        {
            fields: ['role_code']
        },
        {
            name: 'idx_audit_resource_lookup',
            fields: ['resource', 'resource_id', 'timestamp']
        }
    ]
});

/**
 * Hook: Empêcher toute modification
 */
AuditLog.addHook('beforeUpdate', () => {
    throw new Error('AuditLog is immutable - updates are not allowed');
});

/**
 * Hook: Empêcher toute suppression
 */
AuditLog.addHook('beforeDestroy', () => {
    throw new Error('AuditLog is immutable - deletion is not allowed');
});

/**
 * Méthode de classe: Journaliser une action
 */
AuditLog.logAction = async function (params) {
    const {
        userId,
        userEmail,
        roleCode,
        action,
        resource,
        resourceId,
        resourceIdentifier,
        changes,
        metadata,
        ipAddress,
        userAgent,
        delegationId,
        status = 'success',
        errorMessage
    } = params;

    return await this.create({
        userId,
        userEmail,
        roleCode,
        action,
        resource,
        resourceId,
        resourceIdentifier,
        changes: changes || {},
        metadata: metadata || {},
        ipAddress,
        userAgent,
        delegationId,
        status,
        errorMessage,
        timestamp: new Date()
    });
};

/**
 * Méthode de classe: Récupérer l'historique d'une ressource
 */
AuditLog.getResourceHistory = async function (resource, resourceId, options = {}) {
    const where = { resource, resourceId };

    if (options.startDate) {
        where.timestamp = { [sequelize.Sequelize.Op.gte]: options.startDate };
    }

    if (options.endDate) {
        where.timestamp = {
            ...where.timestamp,
            [sequelize.Sequelize.Op.lte]: options.endDate
        };
    }

    return await this.findAll({
        where,
        order: [['timestamp', 'DESC']],
        limit: options.limit || 100
    });
};

/**
 * Méthode de classe: Récupérer les actions d'un utilisateur
 */
AuditLog.getUserActions = async function (userId, options = {}) {
    const where = { userId };

    if (options.action) {
        where.action = options.action;
    }

    if (options.resource) {
        where.resource = options.resource;
    }

    return await this.findAll({
        where,
        order: [['timestamp', 'DESC']],
        limit: options.limit || 50
    });
};

/**
 * Méthode de classe: Recherche d'événements de sécurité
 */
AuditLog.getSecurityEvents = async function (options = {}) {
    const securityActions = [
        'login',
        'logout',
        'password_change',
        'password_reset',
        'account_locked',
        'delegation_created',
        'delegation_revoked',
        'permission_denied'
    ];

    const where = {
        action: { [sequelize.Sequelize.Op.in]: securityActions }
    };

    if (options.userId) {
        where.userId = options.userId;
    }

    if (options.status) {
        where.status = options.status;
    }

    return await this.findAll({
        where,
        order: [['timestamp', 'DESC']],
        limit: options.limit || 100
    });
};

module.exports = AuditLog;
