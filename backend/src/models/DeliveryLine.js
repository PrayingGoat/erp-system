const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const DeliveryLine = sequelize.define('DeliveryLine', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    deliveryId: {
        type: DataTypes.UUID,
        field: 'delivery_id',
        allowNull: false
    },
    orderLineId: {
        type: DataTypes.UUID,
        field: 'order_line_id',
        allowNull: false
    },
    articleId: {
        type: DataTypes.UUID,
        field: 'article_id',
        allowNull: false
    },
    quantityDelivered: {
        type: DataTypes.DECIMAL(15, 3),
        field: 'quantity_delivered',
        allowNull: false
    },
    unitId: {
        type: DataTypes.UUID,
        field: 'unit_id'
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
    }
}, {
    tableName: 'delivery_lines',
    timestamps: true,
    underscored: true
});

module.exports = DeliveryLine;
