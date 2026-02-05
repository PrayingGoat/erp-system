const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Article = sequelize.define('Article', {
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
    name: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT
    },
    type: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 'stock',
        validate: {
            isIn: [['stock', 'service', 'consummable']]
        }
    },
    // Classification
    categoryId: {
        type: DataTypes.UUID,
        field: 'category_id'
    },
    // Unités
    baseUnitId: {
        type: DataTypes.UUID,
        field: 'base_unit_id',
        allowNull: true  // Optionnel pour permettre création sans unité
    },
    purchaseUnitId: {
        type: DataTypes.UUID,
        field: 'purchase_unit_id'
    },
    salesUnitId: {
        type: DataTypes.UUID,
        field: 'sales_unit_id'
    },
    // Valorisation
    costMethod: {
        type: DataTypes.STRING(20),
        defaultValue: 'FIFO',
        field: 'cost_method'
    },
    standardCost: {
        type: DataTypes.DECIMAL(15, 6),
        defaultValue: 0,
        field: 'standard_cost'
    },
    averageCost: {
        type: DataTypes.DECIMAL(15, 6),
        defaultValue: 0,
        field: 'average_cost'
    },
    basePrice: {
        type: DataTypes.DECIMAL(15, 6),
        defaultValue: 0,
        field: 'base_price'
    },
    // Stock
    minStockLevel: {
        type: DataTypes.DECIMAL(15, 3),
        defaultValue: 0,
        field: 'min_stock_level'
    },
    reorderPoint: {
        type: DataTypes.DECIMAL(15, 3),
        defaultValue: 0,
        field: 'reorder_point'
    },
    maxStockLevel: {
        type: DataTypes.DECIMAL(15, 3),
        defaultValue: 0,
        field: 'max_stock_level'
    },
    // Traçabilité
    manageBatch: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'manage_batch'
    },
    manageSerial: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'manage_serial'
    },
    manageExpiration: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'manage_expiration'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, {
    tableName: 'articles',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = Article;
