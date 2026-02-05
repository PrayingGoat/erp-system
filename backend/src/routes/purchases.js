const express = require('express');
const router = express.Router();
const PurchaseRequestController = require('../controllers/PurchaseRequestController');
const { authenticate } = require('../middleware/authenticate');
const { requireAction, requireAnyAction } = require('../middleware/permissions');

router.use(authenticate);

const PurchaseOrderController = require('../controllers/PurchaseOrderController');
const ReceptionController = require('../controllers/ReceptionController');
// ... imports

// --- PURCHASE REQUESTS (DA) ---
router.get('/requests', authenticate, requireAction('purchases', 'view'), (req, res) => PurchaseRequestController.getAll(req, res));
router.get('/requests/:id', authenticate, requireAction('purchases', 'view'), (req, res) => PurchaseRequestController.getById(req, res));
router.post('/requests', authenticate, requireAction('purchases', 'create'), (req, res) => PurchaseRequestController.create(req, res));
router.put('/requests/:id', authenticate, requireAction('purchases', 'update'), (req, res) => PurchaseRequestController.update(req, res));
router.post('/requests/:id/submit', authenticate, requireAction('purchases', 'update'), (req, res) => PurchaseRequestController.submit(req, res));
router.post('/requests/:id/approve', authenticate, requireAnyAction('purchases', ['approve_n1', 'approve_n2', 'approve_n3', 'approve_all']), (req, res) => PurchaseRequestController.approve(req, res));
router.post('/requests/:id/reject', authenticate, requireAnyAction('purchases', ['approve_n1', 'approve_n2', 'approve_n3', 'approve_all']), (req, res) => PurchaseRequestController.reject(req, res));
router.post('/requests/:id/transform', authenticate, requireAction('purchases', 'create'), (req, res) => PurchaseRequestController.transformToOrder(req, res));

// --- PURCHASE ORDERS (BC) ---
router.get('/orders', authenticate, requireAction('purchases', 'view'), (req, res) => PurchaseOrderController.getAll(req, res));
router.get('/orders/:id', authenticate, requireAction('purchases', 'view'), (req, res) => PurchaseOrderController.getById(req, res));
router.post('/orders', authenticate, requireAction('purchases', 'create'), (req, res) => PurchaseOrderController.create(req, res));
router.post('/orders/:id/submit', authenticate, requireAction('purchases', 'submit_order'), (req, res) => PurchaseOrderController.submit(req, res));
router.post('/orders/:id/validate', authenticate, requireAction('purchases', 'validate_order'), (req, res) => PurchaseOrderController.validate(req, res));
router.post('/orders/:id/approve', authenticate, requireAnyAction('purchases', ['approve_n1', 'approve_n2', 'approve_n3', 'approve_all']), (req, res) => PurchaseOrderController.approve(req, res));

// --- RECEPTIONS (BR) ---
router.get('/receptions', authenticate, requireAction('stock', 'view'), (req, res) => ReceptionController.getAll(req, res));
router.get('/receptions/:id', authenticate, requireAction('stock', 'view'), (req, res) => ReceptionController.getById(req, res));
router.post('/receptions', authenticate, requireAction('stock', 'receive'), (req, res) => ReceptionController.create(req, res));

module.exports = router;


