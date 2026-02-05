const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const { registerValidation, loginValidation, validate } = require('../validators/authValidator');
const { authenticate } = require('../middleware/authenticate');

// Public routes
router.post('/register', registerValidation, validate, AuthController.register);
router.post('/login', loginValidation, validate, AuthController.login);

// Protected routes
router.get('/me', authenticate, AuthController.getProfile);
router.post('/logout', authenticate, AuthController.logout);

module.exports = router;
