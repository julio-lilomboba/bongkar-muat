const express = require('express');
const router = express.Router();
const kegiatanController = require('../controllers/KegiatanController');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Rute untuk Petugas Lapangan (Kirim data)
router.post('/', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.create(req, res));

// Rute untuk melihat data (Bisa diakses keduanya)
router.get('/', verifyToken, (req, res) => kegiatanController.getAll(req, res));

// Rute untuk Operasional (Verifikasi Terima/Tolak)
router.put('/:id/status', verifyToken, authorizeRole(['petugas_operasional']), (req, res) => kegiatanController.verifikasi(req, res));

// Tambahkan route ini (letakkan di atas route '/:id/status' agar tidak bentrok)
router.get('/my-history', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.getMyHistory(req, res));

router.post('/bulk', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.createBulk(req, res));

router.put('/:id', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.updateRevisi(req, res));

router.put('/:id/status', verifyToken, authorizeRole(['petugas_operasional']), (req, res) => kegiatanController.verifikasi(req, res));

module.exports = router;