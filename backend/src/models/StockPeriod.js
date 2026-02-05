const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const StockPeriod = sequelize.define('StockPeriod', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    month: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1, max: 12 }
    },
    year: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    status: {
        type: DataTypes.STRING(20),
        defaultValue: 'open',
        validate: {
            isIn: [['open', 'closed']]
        }
    },
    closedAt: {
        type: DataTypes.DATE,
        field: 'closed_at'
    },
    closedBy: {
        type: DataTypes.UUID,
        field: 'closed_by'
    }
}, {
    tableName: 'stock_periods',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            unique: true,
            fields: ['month', 'year']
        }
    ]
});

module.exports = StockPeriod;
