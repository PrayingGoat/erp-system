const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const InventoryLine = sequelize.define('InventoryLine', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    inventoryId: {
        type: DataTypes.UUID,
        field: 'inventory_id',
        allowNull: false
    },
    articleId: {
        type: DataTypes.UUID,
        field: 'article_id',
        allowNull: false
    },
    locationId: {
        type: DataTypes.UUID,
        field: 'location_id'
    },
    batchNumber: {
        type: DataTypes.STRING(100),
        field: 'batch_number'
    },
    serialNumber: {
        type: DataTypes.STRING(100),
        field: 'serial_number'
    },
    quantityExpected: {
        type: DataTypes.DECIMAL(15, 3),
        field: 'quantity_expected'
    },
    quantityCounted: {
        type: DataTypes.DECIMAL(15, 3),
        field: 'quantity_counted'
    },
    difference: {
        type: DataTypes.VIRTUAL,
        get() {
            return (this.quantityCounted || 0) - (this.quantityExpected || 0);
        }
    },
    countedBy: {
        type: DataTypes.UUID,
        field: 'counted_by'
    },
    countedAt: {
        type: DataTypes.DATE,
        field: 'counted_at'
    }
}, {
    tableName: 'inventory_lines',
    timestamps: true,
    underscored: true
});

module.exports = InventoryLine;
