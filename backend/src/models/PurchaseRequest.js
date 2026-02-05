const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const PurchaseRequest = sequelize.define('PurchaseRequest', {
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
    requesterId: {
        type: DataTypes.UUID,
        field: 'requester_id',
        allowNull: false
    },
    departmentId: {
        type: DataTypes.UUID,
        field: 'department_id'
    },
    siteId: {
        type: DataTypes.UUID,
        field: 'site_id',
        allowNull: false
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: 'draft',
        validate: {
            isIn: [['draft', 'pending_approval', 'approved', 'rejected', 'ordered', 'partial', 'closed']]
        }
    },
    priority: {
        type: DataTypes.STRING(20),
        defaultValue: 'medium',
        validate: {
            isIn: [['low', 'medium', 'high', 'urgent']]
        }
    },
    description: {
        type: DataTypes.TEXT
    },
    justification: {
        type: DataTypes.TEXT
    },
    desiredDeliveryDate: {
        type: DataTypes.DATEONLY,
        field: 'desired_delivery_date'
    },
    totalAmountEstimated: {
        type: DataTypes.DECIMAL(15, 2),
        field: 'total_amount_estimated'
    },
    currencyId: {
        type: DataTypes.UUID,
        field: 'currency_id'
    },
    approvalDate: {
        type: DataTypes.DATE,
        field: 'approval_date'
    },
    approverId: {
        type: DataTypes.UUID,
        field: 'approver_id'
    },
    rejectionReason: {
        type: DataTypes.TEXT,
        field: 'rejection_reason'
    }
}, {
    tableName: 'purchase_requests',
    timestamps: true,
    underscored: true,
    paranoid: true
});

module.exports = PurchaseRequest;
