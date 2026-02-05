const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    passwordHash: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'password_hash'
    },
    firstName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'first_name'
    },
    lastName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'last_name'
    },
    phone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },

    // === PHASE 2: ACCOUNT-BASED PERMISSION SYSTEM ===
    permissions: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
        comment: 'User-specific permissions: { module: { actions: [...], restrictions: {...} } }'
    },

    roleLabel: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'role_label',
        comment: 'Display label for UI (Acheteur, Magasinier, Commercial, etc.)'
    },

    roleCode: {
        type: DataTypes.STRING(50),
        allowNull: true,
        field: 'role_code',
        comment: 'LEGACY: Old role code (kept for migration)'
    },

    siteId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'site_id',
        comment: 'Site d\'affectation pour filtrage ABAC'
    },

    departmentId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'department_id',
        comment: 'Département pour filtrage ABAC'
    },

    managerId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'manager_id',
        comment: 'Manager hiérarchique'
    },

    attributes: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Attributs ABAC supplémentaires (région, familles autorisées, etc.)',
        defaultValue: {}
    },

    isLockedOut: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_locked_out',
        comment: 'Compte verrouillé'
    },

    failedLoginAttempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'failed_login_attempts',
        comment: 'Nombre de tentatives de connexion échouées'
    },
    // === FIN NOUVEAU SYSTÈME ===

    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    },
    lastLogin: {
        type: DataTypes.DATE,
        field: 'last_login'
    },
    passwordChangedAt: {
        type: DataTypes.DATE,
        field: 'password_changed_at'
    },
    createdBy: {
        type: DataTypes.UUID,
        field: 'created_by'
    },
    updatedBy: {
        type: DataTypes.UUID,
        field: 'updated_by'
    },
    deletedAt: {
        type: DataTypes.DATE,
        field: 'deleted_at'
    }
}, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
    paranoid: true, // Soft delete
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at'
});

module.exports = User;
