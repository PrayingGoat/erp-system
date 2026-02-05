const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Category = sequelize.define('Category', {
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
    parentCategoryId: {
        type: DataTypes.UUID,
        field: 'parent_category_id'
    },
    level: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    },
    path: {
        type: DataTypes.STRING(500)
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, {
    tableName: 'categories',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = Category;
