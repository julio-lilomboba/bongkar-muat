const express = require('express');
const router = express.Router();
const kapalController = require('../controllers/KapalController');

router.get('/', (req, res) => kapalController.getAll(req, res));
router.post('/', (req, res) => kapalController.create(req, res));

module.exports = router;