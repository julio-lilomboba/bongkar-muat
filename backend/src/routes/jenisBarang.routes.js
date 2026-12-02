const express = require('express');
const router = express.Router();
const jenisBarangController = require('../controllers/JenisBarangController');

router.get('/', (req, res) => jenisBarangController.getAll(req, res));
router.post('/', (req, res) => jenisBarangController.create(req, res));

module.exports = router;