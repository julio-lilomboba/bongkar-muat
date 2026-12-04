const jwt = require('jsonwebtoken');
const BaseController = require('../core/BaseController');
const User = require('../models/User');

class AuthController extends BaseController {
    // Atribut kelas
    userModel = User;
    jwtSecret = process.env.JWT_SECRET || 'pelindo_secret_key';

    constructor() {
        super();
        this.login = this.login.bind(this);
        this.updateProfil = this.updateProfil.bind(this);
        this.updatePassword = this.updatePassword.bind(this);
        this.getAllPetugasLapangan = this.getAllPetugasLapangan.bind(this);
        this.createPetugasLapangan = this.createPetugasLapangan.bind(this);
        this.updatePetugasLapangan = this.updatePetugasLapangan.bind(this);
        this.deletePetugasLapangan = this.deletePetugasLapangan.bind(this);
    }

    async login(req, res) {
        try {
            const { username, password } = req.body;
            const user = await this.userModel.findByUsername(username);

            if (!user || !user.verifyPassword(password)) {
                return this.sendError(res, { message: 'Nama pengguna atau kata sandi salah', statusCode: 401 });
            }

            const token = jwt.sign(
                { id: user.id, username: user.username, role: user.role },
                this.jwtSecret,
                { expiresIn: '1d' }
            );

            return this.sendJson(res, {
                message: 'Berhasil masuk',
                token,
                user: user.toJSON()
            });
        } catch (error) {
            return this.sendError(res, error, 500);
        }
    }

    async updateProfil(req, res) {
        try {
            const user = new this.userModel({
                id: req.user.id,
                username: req.body.username,
                nama_lengkap: req.body.nama_lengkap
            });

            const updatedUser = await user.updateProfil();
            return this.sendJson(res, {
                message: 'Profil berhasil diperbarui!',
                user: updatedUser.toJSON()
            });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async updatePassword(req, res) {
        try {
            const { password_lama, password_baru } = req.body;
            const user = await this.userModel.findById(req.user.id);

            if (!user) {
                return this.sendError(res, { message: 'Akun tidak ditemukan', statusCode: 404 });
            }

            await user.updatePassword(password_lama, password_baru);
            return this.sendJson(res, { message: 'Kata sandi berhasil diubah!' });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async getAllPetugasLapangan(req, res) {
        try {
            const rows = await this.userModel.findAllPetugasLapangan();
            return this.sendJson(res, rows);
        } catch (error) {
            return this.sendError(res, error, 500);
        }
    }

    async createPetugasLapangan(req, res) {
        try {
            const petugas = new this.userModel({
                username: req.body.username,
                nama_lengkap: req.body.nama_lengkap,
                password: req.body.password,
                role: 'petugas_lapangan'
            });

            const saved = await petugas.savePetugasLapangan();
            return this.sendJson(res, {
                message: 'Petugas lapangan baru berhasil ditambahkan!',
                data: saved.toJSON()
            }, 201);
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async updatePetugasLapangan(req, res) {
        try {
            const petugas = new this.userModel({
                id: req.params.id,
                username: req.body.username,
                nama_lengkap: req.body.nama_lengkap,
                password: req.body.password || '',
                role: 'petugas_lapangan'
            });

            const updated = await petugas.updatePetugasLapangan();
            return this.sendJson(res, {
                message: 'Data petugas lapangan berhasil diperbarui!',
                data: updated.toJSON()
            });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async deletePetugasLapangan(req, res) {
        try {
            await this.userModel.deletePetugasLapangan(req.params.id);
            return this.sendJson(res, { message: 'Akun petugas lapangan berhasil dihapus!' });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }
}

module.exports = new AuthController();