const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');

// Gunakan arrow function agar 'this' di dalam class tidak error
router.post('/login', (req, res) => authController.login(req, res));

module.exports = router;