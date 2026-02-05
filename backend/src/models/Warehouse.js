const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Warehouse = sequelize.define('Warehouse', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    siteId: {
        type: DataTypes.UUID,
        field: 'site_id',
        allowNull: false
    },
    code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    name: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    type: {
        type: DataTypes.STRING(50)
    },
    managerId: {
        type: DataTypes.UUID,
        field: 'manager_id'
    },
    address: {
        type: DataTypes.TEXT
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, {
    tableName: 'warehouses',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = Warehouse;
