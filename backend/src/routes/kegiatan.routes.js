const express = require('express');
const router = express.Router();
const kegiatanController = require('../controllers/KegiatanController');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Rute untuk Petugas Lapangan (Kirim data satuan & massal)
router.post('/', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.create(req, res));
router.post('/bulk', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.createBulk(req, res));

// Rute riwayat khusus Petugas Lapangan (letakkan di atas /:id agar tidak bentrok)
router.get('/riwayat', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.getRiwayat(req, res));
router.get('/my-history', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.getMyHistory(req, res));

// Rute untuk melihat seluruh data (Bisa diakses keduanya)
router.get('/', verifyToken, (req, res) => kegiatanController.getAll(req, res));

// Revisi seluruh laporan per kapal (letakkan di atas /:id)
router.put('/revisi-bulk', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.revisiBulk(req, res));

// Rute untuk Operasional (Verifikasi Setujui/Tolak — dukung /status dan /verifikasi)
router.put('/:id/status', verifyToken, authorizeRole(['petugas_operasional']), (req, res) => kegiatanController.verifikasi(req, res));
router.put('/:id/verifikasi', verifyToken, authorizeRole(['petugas_operasional']), (req, res) => kegiatanController.verifikasi(req, res));

// Rute untuk Petugas Lapangan (Revisi satuan laporan ditolak)
router.put('/:id', verifyToken, authorizeRole(['petugas_lapangan']), (req, res) => kegiatanController.updateRevisi(req, res));

module.exports = router;