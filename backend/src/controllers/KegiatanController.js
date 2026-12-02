const KegiatanModel = require('../models/KegiatanModel');

class KegiatanController {
    async create(req, res) {
        try {
            // Ambil petugas_id dari token yang login
            const petugas_id = req.user.id;
            
            // Gabungkan data dari body frontend dengan petugas_id
            const dataKegiatan = {
                ...req.body,
                petugas_id: petugas_id
            };

            const newKegiatan = await KegiatanModel.create(dataKegiatan);
            res.status(201).json({
                message: 'Data kegiatan berhasil disimpan!',
                data: newKegiatan
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal menyimpan data ke database' });
        }
    }

    async getAll(req, res) {
        try {
            const data = await KegiatanModel.getAll();
            res.json(data);
        } catch (error) {
            res.status(500).json({ message: 'Gagal mengambil data kegiatan' });
        }
    }
}

module.exports = new KegiatanController();