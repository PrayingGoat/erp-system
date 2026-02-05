const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Permission = sequelize.define('Permission', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    resource: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    action: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'permissions',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false
});

// Add unique index on resource + action
Permission.addHook('afterSync', async () => {
    await sequelize.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_permissions_resource_action 
    ON permissions(resource, action)
  `);
});

module.exports = Permission;
