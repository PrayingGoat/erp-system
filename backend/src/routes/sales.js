const express = require('express');
const router = express.Router();
const SalesOrderController = require('../controllers/SalesOrderController');
const DeliveryController = require('../controllers/DeliveryController');
const { authenticate } = require('../middleware/authenticate');
const { requireAction } = require('../middleware/permissions');

router.use(authenticate);

// --- SALES ORDERS ---
router.get('/orders', authenticate, requireAction('sales', 'view'), (req, res) => SalesOrderController.getAll(req, res));
router.get('/orders/:id', authenticate, requireAction('sales', 'view'), (req, res) => SalesOrderController.getById(req, res));
router.post('/orders', authenticate, requireAction('sales', 'create'), (req, res) => SalesOrderController.create(req, res));

// Approve or Reject exceptional discount (> ceiling)
router.post('/orders/:id/approve-discount', authenticate, requireAction('sales', 'approve_discount'), (req, res) => SalesOrderController.approveDiscount(req, res));
router.post('/orders/:id/reject-discount', authenticate, requireAction('sales', 'approve_discount'), (req, res) => SalesOrderController.rejectDiscount(req, res));

// Cancel order
router.post('/orders/:id/cancel', authenticate, requireAction('sales', 'update'), (req, res) => SalesOrderController.cancel(req, res));

// --- DELIVERIES ---
router.get('/deliveries', authenticate, requireAction('sales', 'view'), (req, res) => DeliveryController.getAll(req, res));
router.get('/deliveries/:id', authenticate, requireAction('sales', 'view'), (req, res) => DeliveryController.getById(req, res));
router.post('/deliveries', authenticate, requireAction('sales', 'create'), (req, res) => DeliveryController.create(req, res));

module.exports = router;

