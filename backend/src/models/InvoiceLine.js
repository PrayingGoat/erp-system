const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const InvoiceLine = sequelize.define('InvoiceLine', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    invoiceId: {
        type: DataTypes.UUID,
        field: 'invoice_id',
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
    taxAmount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'tax_amount'
    },
    totalPriceNet: {
        type: DataTypes.DECIMAL(15, 2),
        field: 'total_price_net',
        allowNull: false
    },
    totalPriceTtc: {
        type: DataTypes.DECIMAL(15, 2),
        field: 'total_price_ttc'
    }
}, {
    tableName: 'invoice_lines',
    timestamps: true,
    underscored: true
});

module.exports = InvoiceLine;
