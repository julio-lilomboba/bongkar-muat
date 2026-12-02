const KapalModel = require('../models/KapalModel');

class KapalController {
    async getAll(req, res) {
        try {
            const data = await KapalModel.getAll();
            res.json(data);
        } catch (error) {
            res.status(500).json({ message: 'Gagal mengambil data kapal' });
        }
    }

    async create(req, res) {
        try {
            const newData = await KapalModel.create(req.body);
            res.status(201).json({ message: 'Kapal berhasil ditambahkan', data: newData });
        } catch (error) {
            res.status(500).json({ message: 'Gagal menambahkan kapal' });
        }
    }

    async update(req, res) {
        try {
            const updatedData = await KapalModel.update(req.params.id, req.body);
            res.json({ message: 'Kapal berhasil diubah', data: updatedData });
        } catch (error) {
            res.status(500).json({ message: 'Gagal mengubah kapal' });
        }
    }

    async delete(req, res) {
        try {
            await KapalModel.delete(req.params.id);
            res.json({ message: 'Kapal berhasil dihapus' });
        } catch (error) {
            res.status(500).json({ message: 'Gagal menghapus kapal' });
        }
    }
}

module.exports = new KapalController();