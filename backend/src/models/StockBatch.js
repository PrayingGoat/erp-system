const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const StockBatch = sequelize.define('StockBatch', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    batchNumber: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'batch_number'
    },
    articleId: {
        type: DataTypes.UUID,
        field: 'article_id',
        allowNull: false
    },
    productionDate: {
        type: DataTypes.DATEONLY,
        field: 'production_date'
    },
    expiryDate: {
        type: DataTypes.DATEONLY,
        field: 'expiry_date',
        comment: 'DLC - Date Limite de Consommation'
    },
    bestBeforeDate: {
        type: DataTypes.DATEONLY,
        field: 'best_before_date',
        comment: 'DLUO - Date Limite d\'Utilisation Optimale'
    },
    status: {
        type: DataTypes.STRING(20),
        defaultValue: 'available',
        validate: {
            isIn: [['available', 'quarantined', 'expired', 'locked']]
        }
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'stock_batches',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            unique: true,
            fields: ['batch_number', 'article_id']
        }
    ]
});

module.exports = StockBatch;
