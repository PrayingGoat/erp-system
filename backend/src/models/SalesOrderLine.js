const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const SalesOrderLine = sequelize.define('SalesOrderLine', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    orderId: {
        type: DataTypes.UUID,
        field: 'order_id',
        allowNull: false
    },
    articleId: {
        type: DataTypes.UUID,
        field: 'article_id'
    },
    description: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    quantity: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false
    },
    unitId: {
        type: DataTypes.UUID,
        field: 'unit_id'
    },
    unitPrice: {
        type: DataTypes.DECIMAL(15, 6),
        field: 'unit_price',
        allowNull: false
    },
    discountPercent: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0,
        field: 'discount_percent'
    },
    taxId: {
        type: DataTypes.UUID,
        field: 'tax_id'
    },
    totalPriceNet: {
        type: DataTypes.DECIMAL(15, 2),
        field: 'total_price_net',
        allowNull: false
    },
    quantityShipped: {
        type: DataTypes.DECIMAL(15, 3),
        defaultValue: 0,
        field: 'quantity_shipped'
    },
    warehouseId: {
        type: DataTypes.UUID,
        field: 'warehouse_id' // Permet de savoir dans quel entrepôt le stock est réservé
    },
    batchNumber: {
        type: DataTypes.STRING(100),
        field: 'batch_number'
    }
}, {
    tableName: 'sales_order_lines',
    timestamps: true,
    underscored: true
});

module.exports = SalesOrderLine;
