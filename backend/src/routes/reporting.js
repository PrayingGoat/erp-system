const express = require('express');
const router = express.Router();
const ReportingController = require('../controllers/ReportingController');
const { authenticate } = require('../middleware/authenticate');
const { requireAction } = require('../middleware/permissions');

router.use(authenticate);

// Direction Dashboard (Requires View Reports permission)
// For now we map it to 'stock' 'view' or a specific 'reporting' 'view' if we create it.
// Let's assume 'reporting.view' permission or admin.
router.get('/direction', authenticate, requireAction('reporting', 'view'), (req, res) => ReportingController.getDirectionStats(req, res));

module.exports = router;
