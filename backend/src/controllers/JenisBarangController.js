const BaseController = require('../core/BaseController');
const JenisBarang = require('../models/JenisBarangModel');

class JenisBarangController extends BaseController {
    // Atribut kelas
    jenisBarangModel = JenisBarang;

    constructor() {
        super();
        this.getAll = this.getAll.bind(this);
        this.create = this.create.bind(this);
        this.update = this.update.bind(this);
        this.delete = this.delete.bind(this);

        // Alias agar tetap cocok dengan jenisBarang.routes.js
        this.getAllJenisBarang = this.getAll;
        this.tambahJenisBarang = this.create;
        this.updateJenisBarang = this.update;
        this.hapusJenisBarang = this.delete;
    }

    async getAll(req, res) {
        try {
            const rows = await this.jenisBarangModel.findAll();
            return this.sendJson(res, rows);
        } catch (error) {
            return this.sendError(res, error, 500);
        }
    }

    async create(req, res) {
        try {
            const barang = new this.jenisBarangModel({
                nama: req.body.nama,
                kemasan: req.body.kemasan,
                faktor_berat: req.body.faktor_berat,
                harga: req.body.harga,
                kategori: req.body.kategori || 'Umum'
            });

            const saved = await barang.save();
            return this.sendJson(res, {
                message: 'Data master barang berhasil ditambahkan!',
                data: saved
            }, 201);
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async update(req, res) {
        try {
            const barang = new this.jenisBarangModel({
                id: req.params.id,
                nama: req.body.nama,
                kemasan: req.body.kemasan,
                faktor_berat: req.body.faktor_berat,
                harga: req.body.harga,
                kategori: req.body.kategori || 'Umum'
            });

            const updated = await barang.update();
            return this.sendJson(res, {
                message: 'Data master barang berhasil diperbarui!',
                data: updated
            });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async delete(req, res) {
        try {
            await this.jenisBarangModel.delete(req.params.id);
            return this.sendJson(res, { message: 'Data master barang berhasil dihapus!' });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }
}

module.exports = new JenisBarangController();