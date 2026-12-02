const jwt = require('jsonwebtoken');
const UserModel = require('../models/UserModel');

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
}

module.exports = new AuthController();