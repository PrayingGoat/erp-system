const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/sequelize');

const RolePermission = sequelize.define('RolePermission', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    roleId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'role_id'
    },
    permissionId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'permission_id'
    },
    conditions: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'ABAC conditions (amount_max, sites, departments, etc.)'
    }
}, {
    tableName: 'role_permissions',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = RolePermission;
