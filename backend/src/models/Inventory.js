const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Inventory = sequelize.define('Inventory', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    siteId: {
        type: DataTypes.UUID,
        field: 'site_id',
        allowNull: false
    },
    warehouseId: {
        type: DataTypes.UUID,
        field: 'warehouse_id'
    },
    type: {
        type: DataTypes.STRING(50),
        defaultValue: 'annual'
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: 'draft',
        validate: {
            isIn: [['draft', 'in_progress', 'validated', 'adjusted']]
        }
    },
    startDate: {
        type: DataTypes.DATEONLY,
        field: 'start_date'
    },
    endDate: {
        type: DataTypes.DATEONLY,
        field: 'end_date'
    },
    description: {
        type: DataTypes.TEXT
    },
    createdBy: {
        type: DataTypes.UUID,
        field: 'created_by'
    },
    validatedBy: {
        type: DataTypes.UUID,
        field: 'validated_by'
    },
    validatedAt: {
        type: DataTypes.DATE,
        field: 'validated_at'
    },
    countedBy: {
        type: DataTypes.UUID,
        field: 'counted_by'
    },
    countedAt: {
        type: DataTypes.DATE,
        field: 'counted_at'
    },
    requiresApproval: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'requires_approval'
    }
}, {
    tableName: 'inventories',
    timestamps: true,
    underscored: true
});

module.exports = Inventory;
