const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Customer = sequelize.define('Customer', {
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
    taxId: {
        type: DataTypes.STRING(50),
        field: 'tax_id'
    },
    address: {
        type: DataTypes.TEXT
    },
    city: {
        type: DataTypes.STRING(100)
    },
    country: {
        type: DataTypes.STRING(100)
    },
    phone: {
        type: DataTypes.STRING(50)
    },
    email: {
        type: DataTypes.STRING(255),
        validate: {
            isEmail: true
        }
    },
    website: {
        type: DataTypes.STRING(255)
    },
    creditLimit: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'credit_limit'
    },
    currentBalance: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'current_balance'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'customers',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = Customer;
