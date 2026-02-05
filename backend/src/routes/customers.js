const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/CustomerController');
const { authenticate } = require('../middleware/authenticate');

// Middleware d'authentification pour toutes les routes
router.use(authenticate);

// Routes CRUD
router.get('/', (req, res) => CustomerController.getAll(req, res));
router.get('/:id', (req, res) => CustomerController.getById(req, res));
router.post('/', (req, res) => CustomerController.create(req, res));
router.put('/:id', (req, res) => CustomerController.update(req, res));
router.delete('/:id', (req, res) => CustomerController.delete(req, res));

module.exports = router;

