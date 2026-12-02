const KapalModel = require('../models/KapalModel');

class KapalController {
    async getAll(req, res) {
        try {
            const kapal = await KapalModel.getAll();
            res.json(kapal);
        } catch (error) {
            res.status(500).json({ message: 'Gagal mengambil data kapal' });
        }
    }

    async create(req, res) {
        try {
            const newKapal = await KapalModel.create(req.body);
            res.status(201).json({ message: 'Kapal berhasil ditambahkan', data: newKapal });
        } catch (error) {
            res.status(500).json({ message: 'Gagal menambahkan kapal' });
        }
    }
}

module.exports = new KapalController();