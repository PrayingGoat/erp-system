const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const SalesOrder = sequelize.define('SalesOrder', {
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
    customerId: {
        type: DataTypes.UUID,
        field: 'customer_id',
        allowNull: false
    },
    siteId: {
        type: DataTypes.UUID,
        field: 'site_id',
        allowNull: false
    },
    salespersonId: {
        type: DataTypes.UUID,
        field: 'salesperson_id'
    },
    quoteId: {
        type: DataTypes.UUID,
        field: 'quote_id'
    },
    customerRef: {
        type: DataTypes.STRING(100),
        field: 'customer_ref'
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: 'draft',
        validate: {
            isIn: [['draft', 'confirmed', 'processing', 'shipped', 'delivered', 'invoiced', 'cancelled', 'pending_discount_approval']]
        }
    },
    orderDate: {
        type: DataTypes.DATEONLY,
        defaultValue: DataTypes.NOW,
        field: 'order_date'
    },
    deliveryDateRequested: {
        type: DataTypes.DATEONLY,
        field: 'delivery_date_requested'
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
    shippingAddress: {
        type: DataTypes.TEXT,
        field: 'shipping_address'
    },
    billingAddress: {
        type: DataTypes.TEXT,
        field: 'billing_address'
    },
    notes: {
        type: DataTypes.TEXT
    },
    discountPercentage: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0,
        field: 'discount_percentage'
    },
    discountAmount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'discount_amount'
    },
    discountApprovedBy: {
        type: DataTypes.UUID,
        field: 'discount_approved_by'
    },
    discountApprovedAt: {
        type: DataTypes.DATE,
        field: 'discount_approved_at'
    },
    discountJustification: {
        type: DataTypes.TEXT,
        field: 'discount_justification'
    }
}, {
    tableName: 'sales_orders',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = SalesOrder;
