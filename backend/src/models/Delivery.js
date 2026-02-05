const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Delivery = sequelize.define('Delivery', {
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
    orderId: {
        type: DataTypes.UUID,
        field: 'order_id',
        allowNull: false
    },
    customerId: {
        type: DataTypes.UUID,
        field: 'customer_id'
    },
    warehouseId: {
        type: DataTypes.UUID,
        field: 'warehouse_id',
        allowNull: false
    },
    shipperId: {
        type: DataTypes.UUID,
        field: 'shipper_id'
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: 'draft',
        validate: {
            isIn: [['draft', 'validated']]
        }
    },
    deliveryDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'delivery_date'
    },
    trackingNumber: {
        type: DataTypes.STRING(100),
        field: 'tracking_number'
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'deliveries',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = Delivery;
