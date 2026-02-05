const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/sequelize');

/**
 * Modèle de Demande de Validation
 * 
 * Gère les demandes de double validation pour les opérations sensibles.
 */
const ValidationRequest = sequelize.define('ValidationRequest', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    operationType: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'operation_type',
        comment: 'Type d\'opération (ex: purchase.order.cancel, stock.adjustment.major)'
    },

    resource: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Type de ressource concernée'
    },

    resourceId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'resource_id',
        comment: 'ID de la ressource concernée (si existante)'
    },

    requestedBy: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'requested_by',
        comment: 'Utilisateur qui demande la validation'
    },

    requestedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'requested_at',
        comment: 'Date de la demande'
    },

    validatedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'validated_by',
        comment: 'Utilisateur qui a validé/rejeté'
    },

    validatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'validated_at',
        comment: 'Date de validation/rejet'
    },

    status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected', 'expired'),
        allowNull: false,
        defaultValue: 'pending',
        comment: 'Statut de la demande'
    },

    data: {
        type: DataTypes.JSONB,
        allowNull: false,
        comment: 'Données de l\'opération à valider',
        defaultValue: {}
    },

    context: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Contexte supplémentaire (montant, raison, etc.)',
        defaultValue: {}
    },

    requesterComment: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'requester_comment',
        comment: 'Commentaire du demandeur'
    },

    validatorComment: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'validator_comment',
        comment: 'Commentaire du validateur'
    },

    expiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'expires_at',
        comment: 'Date d\'expiration de la demande'
    },

    allowedValidators: {
        type: DataTypes.JSONB,
        allowNull: true,
        field: 'allowed_validators',
        comment: 'Liste des rôles autorisés à valider',
        defaultValue: []
    },

    priority: {
        type: DataTypes.ENUM('low', 'normal', 'high', 'urgent'),
        allowNull: false,
        defaultValue: 'normal',
        comment: 'Priorité de la demande'
    },

    notificationsSent: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'notifications_sent',
        comment: 'Nombre de notifications envoyées'
    },

    lastNotificationAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'last_notification_at',
        comment: 'Date de la dernière notification'
    }
}, {
    tableName: 'validation_requests',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            fields: ['requested_by']
        },
        {
            fields: ['validated_by']
        },
        {
            fields: ['status']
        },
        {
            fields: ['operation_type']
        },
        {
            fields: ['resource', 'resource_id']
        },
        {
            name: 'idx_pending_validations',
            fields: ['status', 'expires_at']
        }
    ]
});

/**
 * Méthode d'instance: Approuver la demande
 */
ValidationRequest.prototype.approve = async function (validatorId, comment = null) {
    this.status = 'approved';
    this.validatedBy = validatorId;
    this.validatedAt = new Date();
    this.validatorComment = comment;
    await this.save();
    return this;
};

/**
 * Méthode d'instance: Rejeter la demande
 */
ValidationRequest.prototype.reject = async function (validatorId, comment) {
    this.status = 'rejected';
    this.validatedBy = validatorId;
    this.validatedAt = new Date();
    this.validatorComment = comment;
    await this.save();
    return this;
};

/**
 * Méthode d'instance: Vérifier si la demande est expirée
 */
ValidationRequest.prototype.isExpired = function () {
    if (!this.expiresAt) return false;
    return new Date() > this.expiresAt;
};

/**
 * Méthode d'instance: Vérifier si un utilisateur peut valider
 */
ValidationRequest.prototype.canBeValidatedBy = function (user) {
    // Le demandeur ne peut pas s'auto-valider
    if (this.requestedBy === user.id) {
        return false;
    }

    // Vérifier si le rôle est autorisé
    if (this.allowedValidators && this.allowedValidators.length > 0) {
        return this.allowedValidators.includes(user.roleCode);
    }

    return true;
};

/**
 * Méthode de classe: Récupérer les demandes en attente pour un validateur
 */
ValidationRequest.getPendingForValidator = async function (userRoleCode, options = {}) {
    const where = {
        status: 'pending',
        allowedValidators: { [sequelize.Sequelize.Op.contains]: [userRoleCode] }
    };

    // Exclure les demandes expirées
    const now = new Date();
    where[sequelize.Sequelize.Op.or] = [
        { expiresAt: null },
        { expiresAt: { [sequelize.Sequelize.Op.gt]: now } }
    ];

    return await this.findAll({
        where,
        order: [
            ['priority', 'DESC'],
            ['requested_at', 'ASC']
        ],
        limit: options.limit || 50
    });
};

/**
 * Méthode de classe: Récupérer les demandes d'un utilisateur
 */
ValidationRequest.getByRequester = async function (userId, options = {}) {
    const where = { requestedBy: userId };

    if (options.status) {
        where.status = options.status;
    }

    return await this.findAll({
        where,
        order: [['requested_at', 'DESC']],
        limit: options.limit || 20
    });
};

/**
 * Méthode de classe: Marquer les demandes expirées
 */
ValidationRequest.markExpired = async function () {
    const now = new Date();
    const [affectedCount] = await this.update(
        { status: 'expired' },
        {
            where: {
                status: 'pending',
                expiresAt: { [sequelize.Sequelize.Op.lt]: now }
            }
        }
    );
    return affectedCount;
};

/**
 * Méthode de classe: Créer une demande avec expiration par défaut
 */
ValidationRequest.createRequest = async function (params) {
    const {
        operationType,
        resource,
        resourceId,
        requestedBy,
        data,
        context,
        requesterComment,
        allowedValidators,
        priority = 'normal',
        expirationHours = 72 // 3 jours par défaut
    } = params;

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + expirationHours);

    return await this.create({
        operationType,
        resource,
        resourceId,
        requestedBy,
        data,
        context,
        requesterComment,
        allowedValidators,
        priority,
        expiresAt
    });
};

module.exports = ValidationRequest;
