const AuthService = require('../services/AuthService');
const logger = require('../config/logger');

class AuthController {
    /**
     * Register new user
     * POST /api/v1/auth/register
     */
    static async register(req, res) {
        try {
            const { email, password, firstName, lastName, phone } = req.body;

            const result = await AuthService.register({
                email,
                password,
                firstName,
                lastName,
                phone
            });

            logger.info(`New user registered: ${email}`);

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: result
            });
        } catch (error) {
            logger.error('Registration failed:', error);

            res.status(400).json({
                success: false,
                message: error.message || 'Registration failed'
            });
        }
    }

    /**
     * Login user
     * POST /api/v1/auth/login
     */
    static async login(req, res) {
        try {
            const { email, password } = req.body;

            const result = await AuthService.login(email, password);

            logger.info(`User logged in: ${email}`);

            res.json({
                success: true,
                message: 'Login successful',
                data: result
            });
        } catch (error) {
            logger.error('Login failed:', error);

            res.status(401).json({
                success: false,
                message: error.message || 'Login failed'
            });
        }
    }

    /**
     * Get current user profile
     * GET /api/auth/me
     */
    static async getProfile(req, res) {
        try {
            // req.user is already loaded by authenticate middleware
            const user = req.user;

            res.json({
                success: true,
                data: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    phone: user.phone,
                    permissions: user.permissions || {},
                    roleLabel: user.roleLabel || null,
                    siteId: user.siteId,
                    departmentId: user.departmentId,
                    isActive: user.isActive
                }
            });
        } catch (error) {
            logger.error('Get profile failed:', error);

            res.status(500).json({
                success: false,
                message: 'Failed to fetch profile'
            });
        }
    }

    /**
     * Logout (client-side token removal, server can blacklist if needed)
     * POST /api/v1/auth/logout
     */
    static async logout(req, res) {
        try {
            logger.info(`User logged out: ${req.user.email}`);

            res.json({
                success: true,
                message: 'Logout successful'
            });
        } catch (error) {
            logger.error('Logout error:', error);

            res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }
    }
}

module.exports = AuthController;
