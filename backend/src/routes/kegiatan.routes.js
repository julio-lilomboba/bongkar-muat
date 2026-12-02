const express = require('express');
const router = express.Router();
const kegiatanController = require('../controllers/KegiatanController');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Rute untuk menyimpan (Hanya Petugas Lapangan/Operasional)
router.post('/', verifyToken, (req, res) => kegiatanController.create(req, res));

// Rute untuk melihat semua data kegiatan
router.get('/', verifyToken, (req, res) => kegiatanController.getAll(req, res));

module.exports = router;