const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const { verifyToken } = require('../middleware/auth');

router.post('/login', AuthController.login);
router.put('/profil', verifyToken, AuthController.updateProfil);
router.put('/password', verifyToken, AuthController.updatePassword);

module.exports = router;