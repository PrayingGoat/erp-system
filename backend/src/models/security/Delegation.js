const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/sequelize');

/**
 * Modèle de Délégation Temporaire
 * 
 * Permet à un utilisateur de déléguer temporairement certaines permissions
 * à un autre utilisateur avec une justification et une date d'expiration.
 */
const Delegation = sequelize.define('Delegation', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    fromUserId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'from_user_id',
        comment: 'Utilisateur qui délègue ses permissions'
    },

    toUserId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'to_user_id',
        comment: 'Utilisateur qui reçoit les permissions déléguées'
    },

    permissions: {
        type: DataTypes.JSONB,
        allowNull: false,
        comment: 'Liste des permissions déléguées',
        defaultValue: []
    },

    restrictions: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Restrictions ABAC supplémentaires (montant max, sites, etc.)',
        defaultValue: {}
    },

    startDate: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'start_date',
        comment: 'Date de début de la délégation'
    },

    endDate: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'end_date',
        comment: 'Date de fin de la délégation'
    },

    justification: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: 'Raison de la délégation'
    },

    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
        comment: 'Délégation active ou non'
    },

    createdBy: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'created_by',
        comment: 'Utilisateur qui a créé la délégation'
    },

    revokedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'revoked_at',
        comment: 'Date de révocation de la délégation'
    },

    revokedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'revoked_by',
        comment: 'Utilisateur qui a révoqué la délégation'
    },

    revokeReason: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'revoke_reason',
        comment: 'Raison de la révocation'
    },

    usageCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'usage_count',
        comment: 'Nombre de fois que la délégation a été utilisée'
    },

    lastUsedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'last_used_at',
        comment: 'Dernière utilisation de la délégation'
    }
}, {
    tableName: 'delegations',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            fields: ['from_user_id']
        },
        {
            fields: ['to_user_id']
        },
        {
            fields: ['is_active']
        },
        {
            fields: ['start_date', 'end_date']
        }
    ]
});

/**
 * Méthode d'instance: Vérifie si la délégation est valide
 */
Delegation.prototype.isValid = function () {
    const now = new Date();
    return (
        this.isActive &&
        !this.revokedAt &&
        now >= this.startDate &&
        now <= this.endDate
    );
};

/**
 * Méthode d'instance: Incrémente le compteur d'utilisation
 */
Delegation.prototype.incrementUsage = async function () {
    this.usageCount += 1;
    this.lastUsedAt = new Date();
    await this.save();
};

/**
 * Méthode de classe: Récupère les délégations actives pour un utilisateur
 */
Delegation.getActiveDelegationsForUser = async function (userId) {
    const now = new Date();
    return await this.findAll({
        where: {
            toUserId: userId,
            isActive: true,
            revokedAt: null,
            startDate: { [sequelize.Sequelize.Op.lte]: now },
            endDate: { [sequelize.Sequelize.Op.gte]: now }
        }
    });
};

/**
 * Méthode de classe: Nettoie les délégations expirées
 */
Delegation.cleanupExpired = async function () {
    const now = new Date();
    const [affectedCount] = await this.update(
        { isActive: false },
        {
            where: {
                endDate: { [sequelize.Sequelize.Op.lt]: now },
                isActive: true
            }
        }
    );
    return affectedCount;
};

module.exports = Delegation;
