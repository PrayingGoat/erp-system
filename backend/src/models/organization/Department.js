const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/sequelize');

/**
 * Modèle Département / Service
 * 
 * Représente un département ou service de l'entreprise
 * pour le filtrage ABAC par structure organisationnelle.
 */
const Department = sequelize.define('Department', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
        comment: 'Code unique du département (ex: ACH, VEN, MAG, FIN)'
    },

    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Nom du département'
    },

    type: {
        type: DataTypes.ENUM('achats', 'ventes', 'magasin', 'finance', 'direction', 'production', 'rh', 'it', 'qualite'),
        allowNull: false,
        comment: 'Type de département'
    },

    description: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Description du département'
    },

    managerId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'manager_id',
        comment: 'Responsable du département'
    },

    parentDepartmentId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'parent_department_id',
        comment: 'Département parent (si hiérarchie)'
    },

    costCenter: {
        type: DataTypes.STRING(50),
        allowNull: true,
        field: 'cost_center',
        comment: 'Centre de coût associé'
    },

    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
        comment: 'Département actif ou non'
    },

    attributes: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Attributs supplémentaires du département',
        defaultValue: {}
    },

    deletedAt: {
        type: DataTypes.DATE,
        field: 'deleted_at'
    }
}, {
    tableName: 'departments',
    timestamps: true,
    underscored: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    indexes: [
        {
            unique: true,
            fields: ['code']
        },
        {
            fields: ['type']
        },
        {
            fields: ['manager_id']
        },
        {
            fields: ['parent_department_id']
        },
        {
            fields: ['is_active']
        }
    ]
});

/**
 * Méthode de classe: Récupérer la hiérarchie d'un département
 */
Department.getHierarchy = async function (departmentId) {
    const hierarchy = [];
    let currentDept = await this.findByPk(departmentId);

    while (currentDept) {
        hierarchy.unshift(currentDept);
        if (currentDept.parentDepartmentId) {
            currentDept = await this.findByPk(currentDept.parentDepartmentId);
        } else {
            break;
        }
    }

    return hierarchy;
};

/**
 * Méthode de classe: Récupérer tous les sous-départements
 */
Department.getSubDepartments = async function (departmentId, recursive = false) {
    const subDepts = await this.findAll({
        where: { parentDepartmentId: departmentId, isActive: true }
    });

    if (recursive) {
        const allSubDepts = [...subDepts];
        for (const dept of subDepts) {
            const children = await this.getSubDepartments(dept.id, true);
            allSubDepts.push(...children);
        }
        return allSubDepts;
    }

    return subDepts;
};

module.exports = Department;
