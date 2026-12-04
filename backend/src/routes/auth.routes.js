const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const { verifyToken, authorizeRole } = require('../middleware/auth');

router.post('/login', AuthController.login);
router.put('/profil', verifyToken, AuthController.updateProfil);
router.put('/password', verifyToken, AuthController.updatePassword);

// Manajemen Akun Petugas Lapangan (Khusus Petugas Operasional)
router.get('/petugas-lapangan', verifyToken, authorizeRole(['petugas_operasional']), AuthController.getAllPetugasLapangan);
router.post('/petugas-lapangan', verifyToken, authorizeRole(['petugas_operasional']), AuthController.createPetugasLapangan);
router.put('/petugas-lapangan/:id', verifyToken, authorizeRole(['petugas_operasional']), AuthController.updatePetugasLapangan);
router.delete('/petugas-lapangan/:id', verifyToken, authorizeRole(['petugas_operasional']), AuthController.deletePetugasLapangan);

module.exports = router;