const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../config/logger');

/**
 * Middleware to authenticate requests using JWT
 * NO ROLE CHECKS - All authenticated users have full access
 */
const authenticate = async (req, res, next) => {
    try {
        // Extract token from header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        const token = authHeader.substring(7); // Remove 'Bearer '

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch user with basic information only
        const user = await User.findByPk(decoded.id, {
            attributes: {
                exclude: ['passwordHash']
            }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if account is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is disabled'
            });
        }

        // Check if account is locked
        if (user.isLockedOut) {
            return res.status(401).json({
                success: false,
                message: 'Account is locked. Please contact administrator.'
            });
        }

        // Attach user to request (no role checks, no permissions)
        req.user = user;
        req.userId = user.id;

        // Log successful authentication
        logger.debug(`User ${user.email} authenticated (no role checks)`);

        next();

    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired'
            });
        }

        logger.error('Authentication error:', error);
        return res.status(500).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};

module.exports = { authenticate };
