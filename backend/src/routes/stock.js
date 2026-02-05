const express = require('express');
const router = express.Router();
const StockController = require('../controllers/StockController');
const WarehouseController = require('../controllers/WarehouseController');
const PickingController = require('../controllers/PickingController');
const { authenticate } = require('../middleware/authenticate');
const { requireAction, requireAnyAction } = require('../middleware/permissions');
const StockPeriodController = require('../controllers/StockPeriodController');

router.use(authenticate);

// --- STOCK PERIODS (Clôture) ---
router.get('/periods', authenticate, requireAction('stock', 'view'), (req, res) => StockPeriodController.getAll(req, res));
router.post('/periods/close', authenticate, requireAction('stock', 'validate_all'), (req, res) => StockPeriodController.close(req, res));
router.post('/periods/reopen', authenticate, requireAction('stock', 'validate_all'), (req, res) => StockPeriodController.reopen(req, res));

// --- PICKING (Expéditions) ---
router.get('/picking/pending', authenticate, requireAction('stock', 'ship'), (req, res) => PickingController.getPendingPicking(req, res));
router.post('/picking/:orderId/validate', authenticate, requireAction('stock', 'ship'), (req, res) => PickingController.validatePicking(req, res));

// View Stock Levels
router.get('/levels', authenticate, requireAction('stock', 'view'), (req, res) => StockController.getLevels(req, res));

// View Movements History
router.get('/movements', authenticate, requireAction('stock', 'view'), (req, res) => StockController.getMovements(req, res));

// Create Transfer
router.post('/transfers', authenticate, requireAction('stock', 'transfer'), (req, res) => StockController.createTransfer(req, res));

// Manual Adjustment (Minor or All)
router.post('/adjust', authenticate, requireAnyAction('stock', ['adjust_minor', 'adjust_all']), (req, res) => StockController.adjustStock(req, res));

// Warehouse Management
router.get('/warehouses', authenticate, requireAction('stock', 'view'), (req, res) => WarehouseController.getAll(req, res));
router.get('/warehouses/:id', authenticate, requireAction('stock', 'view'), (req, res) => WarehouseController.getById(req, res));
router.post('/warehouses', authenticate, requireAction('stock', 'create'), (req, res) => WarehouseController.create(req, res));
router.put('/warehouses/:id', authenticate, requireAction('stock', 'update'), (req, res) => WarehouseController.update(req, res));
router.delete('/warehouses/:id', authenticate, requireAction('stock', 'delete'), (req, res) => WarehouseController.delete(req, res));

module.exports = router;

