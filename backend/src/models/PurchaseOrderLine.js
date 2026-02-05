const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const PurchaseOrderLine = sequelize.define('PurchaseOrderLine', {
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
    requestLineId: {
        type: DataTypes.UUID,
        field: 'request_line_id'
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
    quantityReceived: {
        type: DataTypes.DECIMAL(15, 3),
        defaultValue: 0,
        field: 'quantity_received'
    }
}, {
    tableName: 'purchase_order_lines',
    timestamps: true,
    underscored: true
});

module.exports = PurchaseOrderLine;
