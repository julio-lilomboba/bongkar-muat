const jwt = require('jsonwebtoken');
const UserModel = require('../models/UserModel');
const db = require('../config/db');

class AuthController {
    async login(req, res) {
        const { username, password } = req.body;

        try {
            const user = await UserModel.findByUsername(username);

            if (!user) return res.status(404).json({ message: 'User tidak ditemukan' });
            if (password !== user.password) return res.status(401).json({ message: 'Password salah' });

            const token = jwt.sign(
                { id: user.id, username: user.username, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '1d' }
            );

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
    }
    // Update Profil (PUT /api/auth/profil)
    async updateProfil(req, res) {
        try {
            const { username, nama_lengkap } = req.body;
            const userId = req.user.id;

            if (!username || !nama_lengkap) {
                return res.status(400).json({ message: 'Nama pengguna dan nama lengkap wajib diisi' });
            }

            const cekUser = await db.query(
                'SELECT id FROM users WHERE username = $1 AND id != $2',
                [username.trim(), userId]
            );
            if (cekUser.rows.length > 0) {
                return res.status(400).json({ message: 'Nama pengguna sudah dipakai oleh akun lain' });
            }

            const result = await db.query(
                `UPDATE users 
                 SET username = $1, nama_lengkap = $2 
                 WHERE id = $3 
                 RETURNING id, username, role, nama_lengkap`,
                [username.trim(), nama_lengkap.trim(), userId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: 'Data akun tidak ditemukan' });
            }

            res.json({
                message: 'Profil berhasil diperbarui!',
                user: result.rows[0]
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal memperbarui profil di server' });
        }
    }

    // Ganti Password (PUT /api/auth/password)
    async updatePassword(req, res) {
        try {
            const { password_lama, password_baru } = req.body;
            const userId = req.user.id;

            if (!password_lama || !password_baru) {
                return res.status(400).json({ message: 'Kata sandi lama dan baru wajib diisi' });
            }
            if (password_baru.length < 6) {
                return res.status(400).json({ message: 'Kata sandi baru minimal 6 karakter' });
            }

            const result = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
            const user = result.rows[0];

            if (!user || user.password !== password_lama) {
                return res.status(400).json({ message: 'Kata sandi saat ini tidak sesuai' });
            }

            await db.query('UPDATE users SET password = $1 WHERE id = $2', [password_baru, userId]);

            res.json({ message: 'Kata sandi berhasil diubah!' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal mengubah kata sandi' });
        }
    }
}

module.exports = new AuthController();