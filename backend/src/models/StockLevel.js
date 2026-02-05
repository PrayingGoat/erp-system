const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const StockLevel = sequelize.define('StockLevel', {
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
    quantityOnHand: {
        type: DataTypes.DECIMAL(15, 3),
        defaultValue: 0,
        field: 'quantity_on_hand',
        allowNull: false
    },
    quantityReserved: {
        type: DataTypes.DECIMAL(15, 3),
        defaultValue: 0,
        field: 'quantity_reserved',
        allowNull: false
    },
    quantityAvailable: {
        type: DataTypes.VIRTUAL,
        get() {
            return this.quantityOnHand - this.quantityReserved;
        }
    },
    lastMovementAt: {
        type: DataTypes.DATE,
        field: 'last_movement_at'
    }
}, {
    tableName: 'stock_levels',
    timestamps: true,
    underscored: true
});

module.exports = StockLevel;
