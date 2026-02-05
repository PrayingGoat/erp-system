const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Supplier = sequelize.define('Supplier', {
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
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    },
    rating: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'suppliers',
    timestamps: true,
    underscored: true,
    paranoid: true // soft delete
});

module.exports = Supplier;
