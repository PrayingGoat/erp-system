const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const PurchaseRequestLine = sequelize.define('PurchaseRequestLine', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    requestId: {
        type: DataTypes.UUID,
        field: 'request_id',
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
    quantityRequested: {
        type: DataTypes.DECIMAL(15, 3),
        field: 'quantity_requested',
        allowNull: false
    },
    unitId: {
        type: DataTypes.UUID,
        field: 'unit_id'
    },
    estimatedUnitPrice: {
        type: DataTypes.DECIMAL(15, 6),
        field: 'estimated_unit_price'
    },
    quantityOrdered: {
        type: DataTypes.DECIMAL(15, 3),
        defaultValue: 0,
        field: 'quantity_ordered'
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: 'pending',
        validate: {
            isIn: [['pending', 'ordered', 'closed']]
        }
    }
}, {
    tableName: 'purchase_request_lines',
    timestamps: true,
    underscored: true
});

module.exports = PurchaseRequestLine;
