const express = require('express');
const router = express.Router();
const jenisBarangController = require('../controllers/JenisBarangController');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Dapat dibaca oleh Petugas Operasional maupun Petugas Lapangan
router.get('/', verifyToken, jenisBarangController.getAll);

// Hanya Petugas Operasional yang dapat menambah, mengubah, dan menghapus master barang
router.post('/', verifyToken, authorizeRole(['petugas_operasional']), jenisBarangController.create);
router.put('/:id', verifyToken, authorizeRole(['petugas_operasional']), jenisBarangController.update);
router.delete('/:id', verifyToken, authorizeRole(['petugas_operasional']), jenisBarangController.delete);

module.exports = router;