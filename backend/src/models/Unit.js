const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Unit = sequelize.define('Unit', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    type: {
        type: DataTypes.STRING(50)
    },
    isBaseUnit: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_base_unit'
    },
    conversionFactor: {
        type: DataTypes.DECIMAL(15, 6),
        field: 'conversion_factor'
    }
}, {
    tableName: 'units',
    timestamps: false,  // Table units n'a pas created_at/updated_at
    paranoid: false,    // Table units n'a pas deleted_at
    underscored: true
});

module.exports = Unit;
