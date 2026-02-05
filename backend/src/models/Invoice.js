const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Invoice = sequelize.define('Invoice', {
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
    invoiceDate: {
        type: DataTypes.DATEONLY,
        defaultValue: DataTypes.NOW,
        field: 'invoice_date',
        allowNull: false
    },
    dueDate: {
        type: DataTypes.DATEONLY,
        field: 'due_date'
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: 'draft',
        validate: {
            isIn: [['draft', 'validated', 'paid', 'partially_paid', 'cancelled', 'overdue']]
        }
    },
    invoiceType: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'customer', // customer (selling) or supplier (buying)
        field: 'invoice_type'
    },
    customerId: {
        type: DataTypes.UUID,
        field: 'customer_id'
    },
    supplierId: {
        type: DataTypes.UUID,
        field: 'supplier_id'
    },
    saleOrderId: {
        type: DataTypes.UUID,
        field: 'sale_order_id'
    },
    purchaseOrderId: {
        type: DataTypes.UUID,
        field: 'purchase_order_id'
    },
    siteId: {
        type: DataTypes.UUID,
        field: 'site_id',
        allowNull: false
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
    discountAmount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'discount_amount'
    },
    totalAmount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'total_amount'
    },
    paidAmount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'paid_amount'
    },
    notes: {
        type: DataTypes.TEXT
    },
    createdBy: {
        type: DataTypes.UUID,
        field: 'created_by'
    }
}, {
    tableName: 'invoices',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = Invoice;
