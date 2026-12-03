const KegiatanModel = require('../models/KegiatanModel');

class KegiatanController {
    // Fungsi Simpan Data (POST)
    async create(req, res) {
        try {
            const data = {
                ...req.body,
                petugas_id: req.user.id // Diambil dari token JWT
            };
            const result = await KegiatanModel.create(data);
            res.status(201).json({ message: 'Laporan berhasil dikirim!', data: result });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal mengirim laporan' });
        }
    }

    // Fungsi Ambil Data (GET)
    async getAll(req, res) {
        try {
            const data = await KegiatanModel.getAll();
            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal mengambil data kegiatan' });
        }
    }

    // Fungsi Verifikasi (PUT)
    async verifikasi(req, res) {
        try {
            const { status, catatan } = req.body;
            const updated = await KegiatanModel.updateStatus(req.params.id, status, catatan);
            res.json({ message: `Laporan berhasil di${status}`, data: updated });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal memverifikasi laporan' });
        }
    }
        // Tambahkan method ini di dalam class KegiatanController
    async getMyHistory(req, res) {
        try {
            const data = await KegiatanModel.getByPetugasId(req.user.id);
            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal mengambil riwayat pengiriman' });
        }
    }
}

module.exports = new KegiatanController();