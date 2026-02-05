const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/sequelize');

/**
 * Modèle Site / Dépôt
 * 
 * Représente un site physique (dépôt, usine, magasin, bureau)
 * pour le filtrage ABAC par localisation.
 */
const Site = sequelize.define('Site', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
        comment: 'Code unique du site (ex: DEP-001, USN-002)'
    },

    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Nom du site'
    },

    type: {
        type: DataTypes.ENUM('depot', 'usine', 'magasin', 'bureau', 'entrepot'),
        allowNull: false,
        comment: 'Type de site'
    },

    address: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Adresse complète du site'
    },

    city: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'Ville'
    },

    region: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'Région administrative'
    },

    country: {
        type: DataTypes.STRING(100),
        defaultValue: 'Madagascar',
        comment: 'Pays'
    },

    managerId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'manager_id',
        comment: 'Responsable du site'
    },

    phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
        comment: 'Téléphone du site'
    },

    email: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'Email du site'
    },

    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
        comment: 'Site actif ou non'
    },

    attributes: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Attributs supplémentaires du site',
        defaultValue: {}
    },

    deletedAt: {
        type: DataTypes.DATE,
        field: 'deleted_at'
    }
}, {
    tableName: 'sites',
    timestamps: true,
    underscored: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    indexes: [
        {
            unique: true,
            fields: ['code']
        },
        {
            fields: ['type']
        },
        {
            fields: ['region']
        },
        {
            fields: ['is_active']
        }
    ]
});

module.exports = Site;
