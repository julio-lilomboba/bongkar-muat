const express = require('express');
const router = express.Router();
const db = require('../config/db');
const jwt = require('jsonwebtoken');

router.post('/login', async (req, res) => {
    // Hanya ambil username dan password
    const { username, password } = req.body; 

    try {
        const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
        const rows = result.rows;
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan' });
        }

        const user = rows[0];

        // Cek password
        if (password !== user.password) {
            return res.status(401).json({ message: 'Password salah' });
        }

        // Buat Token JWT
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // Kirim respon sukses
        res.json({
            message: 'Login berhasil',
            token: token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                nama_lengkap: user.nama_lengkap
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
});

module.exports = router;