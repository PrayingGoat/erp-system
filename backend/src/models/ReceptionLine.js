const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const ReceptionLine = sequelize.define('ReceptionLine', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    receptionId: {
        type: DataTypes.UUID,
        field: 'reception_id',
        allowNull: false
    },
    orderLineId: {
        type: DataTypes.UUID,
        field: 'order_line_id'
    },
    articleId: {
        type: DataTypes.UUID,
        field: 'article_id',
        allowNull: false
    },
    quantityReceived: {
        type: DataTypes.DECIMAL(15, 3),
        field: 'quantity_received',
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
    },
    expirationDate: {
        type: DataTypes.DATEONLY,
        field: 'expiration_date'
    },
    qualityStatus: {
        type: DataTypes.STRING(50),
        defaultValue: 'good',
        field: 'quality_status'
    }
}, {
    tableName: 'reception_lines',
    timestamps: true,
    underscored: true
});

module.exports = ReceptionLine;
