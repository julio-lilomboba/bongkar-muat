const BaseController = require('../core/BaseController');
const Kegiatan = require('../models/KegiatanModel');

class KegiatanController extends BaseController {
    // Atribut kelas
    kegiatanModel = Kegiatan;

    constructor() {
        super();
        this.create = this.create.bind(this);
        this.createBulk = this.createBulk.bind(this);
        this.getRiwayat = this.getRiwayat.bind(this);
        this.getMyHistory = this.getMyHistory.bind(this);
        this.getAll = this.getAll.bind(this);
        this.updateRevisi = this.updateRevisi.bind(this);
        this.update = this.update.bind(this);
        this.verifikasi = this.verifikasi.bind(this);
        this.revisiBulk = this.revisiBulk.bind(this);
    }

    async create(req, res) {
        try {
            const kegiatan = new this.kegiatanModel({
                petugas_id: req.user.id,
                nama_kapal: req.body.nama_kapal,
                jenis_kegiatan: req.body.jenis_kegiatan,
                jenis_barang: req.body.jenis_barang,
                berat_ton: req.body.berat_ton,
                catatan: req.body.catatan
            });

            const saved = await kegiatan.save();
            return this.sendJson(res, {
                message: 'Kegiatan berhasil dicatat!',
                data: saved
            }, 201);
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async createBulk(req, res) {
        try {
            const savedList = await this.kegiatanModel.saveBulk(req.user.id, req.body);
            return this.sendJson(res, {
                message: `${savedList.length} item kegiatan berhasil dicatat!`,
                data: savedList
            }, 201);
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async getRiwayat(req, res) {
        try {
            const rows = await this.kegiatanModel.findByPetugas(req.user.id);
            return this.sendJson(res, rows);
        } catch (error) {
            return this.sendError(res, error, 500);
        }
    }

    async getMyHistory(req, res) {
        return this.getRiwayat(req, res);
    }

    async getAll(req, res) {
        try {
            const rows = await this.kegiatanModel.findAllWithPetugas();
            return this.sendJson(res, rows);
        } catch (error) {
            return this.sendError(res, error, 500);
        }
    }

    async updateRevisi(req, res) {
        try {
            const kegiatan = new this.kegiatanModel({
                id: req.params.id,
                petugas_id: req.user.id,
                nama_kapal: req.body.nama_kapal,
                jenis_kegiatan: req.body.jenis_kegiatan,
                jenis_barang: req.body.jenis_barang,
                berat_ton: req.body.berat_ton,
                catatan: req.body.catatan
            });

            const updated = await kegiatan.updateRevisi();
            return this.sendJson(res, {
                message: 'Laporan berhasil diperbarui dan dikirim ulang!',
                data: updated
            });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async update(req, res) {
        return this.updateRevisi(req, res);
    }

    async verifikasi(req, res) {
        try {
            const { status, catatan } = req.body;
            const updated = await this.kegiatanModel.updateStatus(
                req.params.id,
                status,
                catatan || ''
            );
            return this.sendJson(res, {
                message: `Status laporan berhasil diubah menjadi ${status}`,
                data: updated
            });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async revisiBulk(req, res) {
        try {
            const { oldIds, items } = req.body;
            const updatedList = await this.kegiatanModel.revisiBulk(req.user.id, oldIds, items);
            return this.sendJson(res, {
                message: `Revisi laporan (${updatedList.length} item) berhasil dikirim ulang!`,
                data: updatedList
            });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }
}

module.exports = new KegiatanController();