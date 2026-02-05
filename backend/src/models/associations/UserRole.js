const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/sequelize');

const UserRole = sequelize.define('UserRole', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id'
    },
    roleId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'role_id'
    },
    validFrom: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'valid_from'
    },
    validUntil: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'valid_until'
    },
    justification: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    createdBy: {
        type: DataTypes.UUID,
        field: 'created_by'
    }
}, {
    tableName: 'user_roles',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = UserRole;
