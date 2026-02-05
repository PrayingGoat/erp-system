const express = require('express');
const router = express.Router();
const SecurityController = require('../controllers/SecurityController');
const { authenticate } = require('../middleware/authenticate');

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Gestion des utilisateurs - No role checks
router.get('/users', SecurityController.getUsers);
router.get('/users/:id', SecurityController.getUser);
router.put('/users/:id/role', SecurityController.updateUserRole);

// Données de référence - No role checks
router.get('/roles', SecurityController.getRoles);
router.get('/sites', SecurityController.getSites);
router.get('/departments', SecurityController.getDepartments);

module.exports = router;

