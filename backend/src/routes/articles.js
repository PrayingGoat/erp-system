const express = require('express');
const router = express.Router();
const ArticleController = require('../controllers/ArticleController');
const { authenticate } = require('../middleware/authenticate');

// Middleware d'authentification pour toutes les routes
router.use(authenticate);

// Routes CRUD
router.get('/', (req, res) => ArticleController.getAll(req, res));
router.get('/:id', (req, res) => ArticleController.getById(req, res));
router.post('/', (req, res) => ArticleController.create(req, res));
router.put('/:id', (req, res) => ArticleController.update(req, res));
router.delete('/:id', (req, res) => ArticleController.delete(req, res));

module.exports = router;

