const express = require('express');
const router = express.Router();
const kapalController = require('../controllers/KapalController');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Hanya user login yang bisa akses
router.get('/', verifyToken, (req, res) => kapalController.getAll(req, res));
router.post('/', verifyToken, authorizeRole(['petugas_operasional']), (req, res) => kapalController.create(req, res));
router.put('/:id', verifyToken, authorizeRole(['petugas_operasional']), (req, res) => kapalController.update(req, res));
router.delete('/:id', verifyToken, authorizeRole(['petugas_operasional']), (req, res) => kapalController.delete(req, res));

module.exports = router;