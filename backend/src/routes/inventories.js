const express = require('express');
const router = express.Router();
const InventoryController = require('../controllers/InventoryController');
const { authenticate } = require('../middleware/authenticate');

router.use(authenticate);

// List Inventories
router.get('/', (req, res) => InventoryController.getAll(req, res));

// Create Inventory Session
router.post('/', (req, res) => InventoryController.create(req, res));

// Get Inventory Details with Lines
router.get('/:id', (req, res) => InventoryController.getById(req, res));

// Start Counting (Freeze theoretical stock)
router.post('/:id/start', (req, res) => InventoryController.startCounting(req, res));

// Record individual count
router.post('/:id/count', (req, res) => InventoryController.recordCount(req, res));

// Validate and generate adjustments (enforces counter≠validator)
router.post('/:id/validate', (req, res) => InventoryController.validate(req, res));

// Approve adjustments (for large discrepancies)
router.post('/:id/approve', (req, res) => InventoryController.approve(req, res));

module.exports = router;

