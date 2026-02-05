const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const StockMovement = sequelize.define('StockMovement', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    code: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    movementType: {
        type: DataTypes.STRING(50),
        allowNull: false,
        field: 'movement_type'
    },
    movementDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'movement_date'
    },
    documentType: {
        type: DataTypes.STRING(50),
        field: 'document_type'
    },
    documentId: {
        type: DataTypes.UUID,
        field: 'document_id'
    },
    documentRef: {
        type: DataTypes.STRING(100),
        field: 'document_ref'
    },
    siteId: {
        type: DataTypes.UUID,
        field: 'site_id',
        allowNull: false
    },
    warehouseId: {
        type: DataTypes.UUID,
        field: 'warehouse_id',
        allowNull: false
    },
    locationId: {
        type: DataTypes.UUID,
        field: 'location_id'
    },
    articleId: {
        type: DataTypes.UUID,
        field: 'article_id',
        allowNull: false
    },
    batchNumber: {
        type: DataTypes.STRING(100),
        field: 'batch_number'
    },
    serialNumber: {
        type: DataTypes.STRING(100),
        field: 'serial_number'
    },
    expirationDate: {
        type: DataTypes.DATEONLY,
        field: 'expiration_date'
    },
    quantity: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false
    },
    unitId: {
        type: DataTypes.UUID,
        field: 'unit_id'
    },
    unitCost: {
        type: DataTypes.DECIMAL(15, 6),
        field: 'unit_cost'
    },
    totalCost: {
        type: DataTypes.DECIMAL(15, 2),
        field: 'total_cost'
    },
    previousWeightedCost: {
        type: DataTypes.DECIMAL(15, 6),
        field: 'previous_weighted_cost'
    },
    newWeightedCost: {
        type: DataTypes.DECIMAL(15, 6),
        field: 'new_weighted_cost'
    },
    createdBy: {
        type: DataTypes.UUID,
        field: 'created_by'
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'stock_movements',
    timestamps: true,
    underscored: true,
    updatedAt: false // Only createdAt needed for history
});

module.exports = StockMovement;
