const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/DashboardController');
const { authenticate } = require('../middleware/authenticate');

router.use(authenticate);

router.get('/stats', (req, res) => DashboardController.getStats(req, res));
router.get('/activity', (req, res) => DashboardController.getRecentActivity(req, res));

module.exports = router;
