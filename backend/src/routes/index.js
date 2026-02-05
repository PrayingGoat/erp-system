const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth');
const supplierRoutes = require('./suppliers');
const customerRoutes = require('./customers');
const articleRoutes = require('./articles');
const purchaseRoutes = require('./purchases');

// API version 1
router.use('/auth', authRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/customers', customerRoutes);
router.use('/articles', articleRoutes);
router.use('/purchases', purchaseRoutes);
router.use('/stock', require('./stock'));
router.use('/sales', require('./sales'));
router.use('/inventories', require('./inventories'));
router.use('/dashboard', require('./dashboard'));
router.use('/security', require('./security'));
router.use('/finance', require('./finance'));
router.use('/reporting', require('./reporting'));






module.exports = router;
