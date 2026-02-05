const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Site, Department } = require('../models');
const AuditService = require('./security/AuditService');
const logger = require('../config/logger');

class AuthService {
    /**
     * Hash a password
     */
    static async hashPassword(password) {
        const salt = await bcrypt.genSalt(10);
        return bcrypt.hash(password, salt);
    }

    /**
     * Compare password with hash
     */
    static async comparePassword(password, hash) {
        return bcrypt.compare(password, hash);
    }

    /**
     * Generate JWT token
     */
    static generateToken(user) {
        const payload = {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            roleCode: user.roleCode // Ajout du rôle dans le token
        };

        return jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRE || '24h'
        });
    }

    /**
     * Verify JWT token
     */
    static verifyToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            logger.error('Token verification failed:', error.message);
            return null;
        }
    }

    /**
     * Register new user
     */
    static async register(userData) {
        try {
            // Check if user already exists
            const existingUser = await User.findOne({ where: { email: userData.email } });
            if (existingUser) {
                throw new Error('Email already registered');
            }

            // Hash password
            const passwordHash = await this.hashPassword(userData.password);

            // Create user
            const user = await User.create({
                email: userData.email,
                passwordHash,
                firstName: userData.firstName,
                lastName: userData.lastName,
                phone: userData.phone,
                isActive: true,
                // Pas de rôle par défaut pour sécurité, ou définir un rôle 'INVITE' si nécessaire
                roleCode: null
            });

            // Remove password from response
            const userResponse = user.toJSON();
            delete userResponse.passwordHash;

            // Generate token
            const token = this.generateToken(user);

            return { user: userResponse, token };
        } catch (error) {
            logger.error('Registration error:', error);
            throw error;
        }
    }

    /**
     * Login user
     */
    static async login(email, password) {
        const normalizedEmail = email.toLowerCase().trim();
        try {
            logger.info(`Tentative de connexion pour: ${normalizedEmail}`);

            // Find user with password hash
            const userWithPassword = await User.findOne({
                where: { email: normalizedEmail },
                include: [
                    { model: Site, as: 'site' },
                    { model: Department, as: 'department' }
                ]
            });

            if (!userWithPassword) {
                logger.warn(`Login failed: Utilisateur non trouvé (${normalizedEmail})`);
                await AuditService.log({
                    userEmail: normalizedEmail,
                    action: 'auth.login.failure',
                    status: 'failure',
                    errorMessage: 'User not found'
                });
                throw new Error('Identifiants invalides');
            }

            if (!userWithPassword) {
                await AuditService.log({
                    userEmail: email,
                    action: 'auth.login.failure',
                    status: 'failure',
                    errorMessage: 'User not found'
                });
                throw new Error('Invalid credentials');
            }

            // Check if user is active
            if (!userWithPassword.isActive) {
                throw new Error('Account is disabled');
            }

            // Check if locked
            if (userWithPassword.isLockedOut) {
                throw new Error('Account is locked out due to too many failed attempts');
            }

            // Verify password
            const isPasswordValid = await this.comparePassword(password, userWithPassword.passwordHash);
            if (!isPasswordValid) {
                logger.warn(`Login failed: Mot de passe incorrect pour ${normalizedEmail}`);
                await AuditService.logFailure(userWithPassword, 'auth.login.failure', 'User', userWithPassword.id, new Error('Invalid password'));
                throw new Error('Identifiants invalides');
            }

            // Update last login & reset failed attempts
            await userWithPassword.update({
                lastLogin: new Date(),
                failedLoginAttempts: 0
            });

            // No role enrichment - role system removed
            let userResponse = userWithPassword.toJSON();
            delete userResponse.passwordHash;

            // Generate token
            const token = this.generateToken(userWithPassword);

            // Log success
            await AuditService.logSuccess(userWithPassword, 'auth.login.success', 'User', userWithPassword.id);

            return { user: userResponse, token };
        } catch (error) {
            logger.error('Login error:', error);
            throw error;
        }
    }

    /**
     * Get user with roles and permissions
     */
    static async getUserWithPermissions(userId) {
        try {
            const user = await User.findByPk(userId, {
                attributes: { exclude: ['passwordHash'] },
                include: [
                    { model: Site, as: 'site' },
                    { model: Department, as: 'department' }
                ]
            });

            if (!user) {
                throw new Error('User not found');
            }

            // No role enrichment - role system removed
            let userResponse = user.toJSON();

            return userResponse;
        } catch (error) {
            logger.error('Get user permissions error:', error);
            throw error;
        }
    }
}

module.exports = AuthService;

