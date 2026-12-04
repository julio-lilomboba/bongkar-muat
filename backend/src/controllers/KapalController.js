const BaseController = require('../core/BaseController');
const Kapal = require('../models/KapalModel');

class KapalController extends BaseController {
    // Atribut kelas
    kapalModel = Kapal;

    constructor() {
        super();
        this.getAll = this.getAll.bind(this);
        this.create = this.create.bind(this);
        this.update = this.update.bind(this);
        this.delete = this.delete.bind(this);

        // Alias agar tetap cocok jika kapal.routes.js memakai nama fungsi lama
        this.getAllKapal = this.getAll;
        this.tambahKapal = this.create;
        this.updateKapal = this.update;
        this.hapusKapal = this.delete;
    }

    async getAll(req, res) {
        try {
            const rows = await this.kapalModel.findAll();
            return this.sendJson(res, rows);
        } catch (error) {
            return this.sendError(res, error, 500);
        }
    }

    async create(req, res) {
        try {
            const kapal = new this.kapalModel({
                nama: req.body.nama,
                destinasi: req.body.destinasi,
                kapasitas: req.body.kapasitas,
                dermaga: req.body.dermaga
            });

            const saved = await kapal.save();
            return this.sendJson(res, {
                message: 'Data kapal berhasil ditambahkan!',
                data: saved
            }, 201);
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async update(req, res) {
        try {
            const kapal = new this.kapalModel({
                id: req.params.id,
                nama: req.body.nama,
                destinasi: req.body.destinasi,
                kapasitas: req.body.kapasitas,
                dermaga: req.body.dermaga
            });

            const updated = await kapal.update();
            return this.sendJson(res, {
                message: 'Data kapal berhasil diperbarui!',
                data: updated
            });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }

    async delete(req, res) {
        try {
            await this.kapalModel.delete(req.params.id);
            return this.sendJson(res, { message: 'Data kapal berhasil dihapus!' });
        } catch (error) {
            return this.sendError(res, error, 400);
        }
    }
}

module.exports = new KapalController();