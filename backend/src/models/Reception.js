const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Reception = sequelize.define('Reception', {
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
        field: 'order_id'
    },
    supplierId: {
        type: DataTypes.UUID,
        field: 'supplier_id'
    },
    warehouseId: {
        type: DataTypes.UUID,
        field: 'warehouse_id',
        allowNull: false
    },
    receiverId: {
        type: DataTypes.UUID,
        field: 'receiver_id',
        allowNull: false
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: 'draft',
        validate: {
            isIn: [['draft', 'validated']]
        }
    },
    receptionDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'reception_date'
    },
    supplierDeliveryNote: {
        type: DataTypes.STRING(100),
        field: 'supplier_delivery_note'
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'receptions',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = Reception;
