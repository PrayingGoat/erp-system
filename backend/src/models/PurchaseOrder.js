const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const PurchaseOrder = sequelize.define('PurchaseOrder', {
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
    supplierId: {
        type: DataTypes.UUID,
        field: 'supplier_id',
        allowNull: false
    },
    siteId: {
        type: DataTypes.UUID,
        field: 'site_id',
        allowNull: false
    },
    buyerId: {
        type: DataTypes.UUID,
        field: 'buyer_id',
        allowNull: false
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: 'draft',
        validate: {
            isIn: [['draft', 'waiting_validation', 'sent', 'ack', 'partial_receipt', 'received', 'closed', 'cancelled']]
        }
    },
    orderDate: {
        type: DataTypes.DATEONLY,
        defaultValue: DataTypes.NOW,
        field: 'order_date'
    },
    expectedDeliveryDate: {
        type: DataTypes.DATEONLY,
        field: 'expected_delivery_date'
    },
    paymentTermId: {
        type: DataTypes.UUID,
        field: 'payment_term_id'
    },
    currencyId: {
        type: DataTypes.UUID,
        field: 'currency_id',
        allowNull: false
    },
    exchangeRate: {
        type: DataTypes.DECIMAL(15, 6),
        defaultValue: 1.0,
        field: 'exchange_rate'
    },
    subtotalAmount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'subtotal_amount'
    },
    taxAmount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'tax_amount'
    },
    totalAmount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'total_amount'
    },
    notes: {
        type: DataTypes.TEXT
    },
    supplierOrderRef: {
        type: DataTypes.STRING(100),
        field: 'supplier_order_ref'
    },
    approvedAt: {
        type: DataTypes.DATE,
        field: 'approved_at'
    },
    approvedBy: {
        type: DataTypes.UUID,
        field: 'approved_by'
    }
}, {
    tableName: 'purchase_orders',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = PurchaseOrder;
