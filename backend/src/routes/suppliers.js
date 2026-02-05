const express = require('express');
const router = express.Router();
const SupplierController = require('../controllers/SupplierController');
const { authenticate } = require('../middleware/authenticate');

// Middleware d'authentification pour toutes les routes
router.use(authenticate);

// Routes CRUD
router.get('/', (req, res) => SupplierController.getAll(req, res));
router.get('/:id', (req, res) => SupplierController.getById(req, res));
router.post('/', (req, res) => SupplierController.create(req, res));
router.put('/:id', (req, res) => SupplierController.update(req, res));
router.delete('/:id', (req, res) => SupplierController.delete(req, res));

module.exports = router;

