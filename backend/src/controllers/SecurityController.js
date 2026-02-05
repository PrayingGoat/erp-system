/**
 * Contrôleur de sécurité pour la gestion des utilisateurs et rôles
 * ROLE SYSTEM REMOVED - Simplified version
 */
const { User, Site, Department } = require('../models');
const { Op } = require('sequelize');
const logger = require('../config/logger');

class SecurityController {
    /**
     * Liste tous les utilisateurs avec leurs affectations
     */
    static async getUsers(req, res) {
        try {
            const { page = 1, limit = 20, search, role } = req.query;
            const offset = (page - 1) * limit;

            console.log('DEBUG: getUsers called', { search, role, page, limit });

            // Vérification de sécurité des modèles
            if (!User) throw new Error('Model User is undefined');
            // Si Site ou Department sont undefined, on warning mais on continue sans include
            const canInclude = !!Site && !!Department;
            if (!canInclude) console.warn('WARNING: Site or Department models are undefined, skipping inclusions');

            const where = {};
            if (search) {
                where[Op.or] = [
                    { email: { [Op.iLike]: `%${search}%` } },
                    { firstName: { [Op.iLike]: `%${search}%` } },
                    { lastName: { [Op.iLike]: `%${search}%` } }
                ];
            }
            if (role) {
                where.roleCode = role;
            }

            const queryOptions = {
                where,
                attributes: [
                    'id', 'email', 'firstName', 'lastName', 'roleCode',
                    'isActive', 'isLockedOut', 'last_login', 'created_at'
                ],
                limit: parseInt(limit),
                offset: parseInt(offset),
                order: [['lastName', 'ASC']]
            };

            if (canInclude) {
                queryOptions.include = [
                    { model: Site, as: 'site', attributes: ['id', 'name', 'code'] },
                    { model: Department, as: 'department', attributes: ['id', 'name', 'code'] }
                ];
            }

            const { count, rows } = await User.findAndCountAll(queryOptions);

            // No role enrichment - role system removed
            const users = rows.map(user => user.toJSON());

            res.json({
                success: true,
                data: users,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    totalPages: Math.ceil(count / limit)
                }
            });
        } catch (error) {
            logger.error('Error listing users:', error);
            console.error('Stack:', error.stack);
            res.status(500).json({ success: false, message: 'Erreur lors de la récupération des utilisateurs: ' + error.message });
        }
    }

    /**
     * Récupère un utilisateur spécifique
     */
    static async getUser(req, res) {
        try {
            const { id } = req.params;
            const user = await User.findByPk(id, {
                attributes: { exclude: ['passwordHash'] },
                include: [
                    { model: Site, as: 'site' },
                    { model: Department, as: 'department' }
                ]
            });

            if (!user) {
                return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
            }

            res.json({ success: true, data: user });
        } catch (error) {
            logger.error('Error fetching user:', error);
            res.status(500).json({ success: false, message: 'Erreur lors de la récupération de l\'utilisateur' });
        }
    }

    /**
     * Met à jour le rôle et les affectations d'un utilisateur
     */
    static async updateUserRole(req, res) {
        try {
            const { id } = req.params;
            const { roleCode, siteId, departmentId, isActive } = req.body;

            const user = await User.findByPk(id);
            if (!user) {
                return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
            }

            // No role validation - role system removed
            // Accept any roleCode value for future use

            // Mise à jour
            if (roleCode !== undefined) user.roleCode = roleCode;
            if (siteId !== undefined) user.siteId = siteId;
            if (departmentId !== undefined) user.departmentId = departmentId;
            if (isActive !== undefined) user.isActive = isActive;

            await user.save();

            // Log l'action
            logger.info(`User ${req.user?.email || 'unknown'} updated user ${user.email}: Role=${roleCode}, Site=${siteId}`);

            res.json({ success: true, message: 'Utilisateur mis à jour avec succès', data: user });
        } catch (error) {
            logger.error('Error updating user role:', error);
            res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour de l\'utilisateur' });
        }
    }

    /**
     * Liste les rôles disponibles
     * ROLE SYSTEM REMOVED - Returns empty array
     */
    static async getRoles(req, res) {
        try {
            // Role system removed - return empty array for now
            // Will be populated with new RBAC/ABAC system in Phase 2
            res.json({ success: true, data: [] });
        } catch (error) {
            logger.error('Error listing roles:', error);
            res.status(500).json({ success: false, message: 'Erreur lors de la récupération des rôles' });
        }
    }

    /**
     * Liste les sites disponibles
     */
    static async getSites(req, res) {
        try {
            const sites = await Site.findAll({
                where: { isActive: true },
                attributes: ['id', 'code', 'name', 'type'],
                order: [['name', 'ASC']]
            });
            res.json({ success: true, data: sites });
        } catch (error) {
            logger.error('Error listing sites:', error);
            res.status(500).json({ success: false, message: 'Erreur lors de la récupération des sites' });
        }
    }

    /**
     * Liste les départements disponibles
     */
    static async getDepartments(req, res) {
        try {
            const departments = await Department.findAll({
                where: { isActive: true },
                attributes: ['id', 'code', 'name', 'type'],
                order: [['name', 'ASC']]
            });
            res.json({ success: true, data: departments });
        } catch (error) {
            logger.error('Error listing departments:', error);
            res.status(500).json({ success: false, message: 'Erreur lors de la récupération des départements' });
        }
    }
}

module.exports = SecurityController;
