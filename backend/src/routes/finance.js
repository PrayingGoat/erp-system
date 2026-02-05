const express = require('express');
const router = express.Router();
const InvoicingController = require('../controllers/InvoicingController');
const { authenticate } = require('../middleware/authenticate');
const { requireAction } = require('../middleware/permissions');

router.use(authenticate);

// --- CUSTOMER INVOICING ---

// Generate invoice from Sales Order
router.post('/invoices/generate-from-sale', requireAction('finance', 'create'), (req, res) => InvoicingController.generateFromSalesOrder(req, res));

// List invoices
router.get('/invoices', requireAction('finance', 'view'), (req, res) => InvoicingController.getAll(req, res));

// Get detail
router.get('/invoices/:id', requireAction('finance', 'view'), (req, res) => InvoicingController.getById(req, res));

// Validate (Draft -> Validated)
router.post('/invoices/:id/validate', requireAction('finance', 'validate'), (req, res) => InvoicingController.validate(req, res));

// Download PDF
router.get('/invoices/:id/pdf', requireAction('finance', 'view'), (req, res) => InvoicingController.downloadPdf(req, res));

module.exports = router;
