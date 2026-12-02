const JenisBarangModel = require('../models/JenisBarangModel');

class JenisBarangController {
    async getAll(req, res) {
        try {
            const data = await JenisBarangModel.getAll();
            res.json(data);
        } catch (error) {
            res.status(500).json({ message: 'Gagal mengambil data jenis barang' });
        }
    }

    async create(req, res) {
        const { nama, kategori } = req.body;
        try {
            const newData = await JenisBarangModel.create(nama, kategori);
            res.status(201).json({ message: 'Berhasil ditambahkan', data: newData });
        } catch (error) {
            res.status(500).json({ message: 'Gagal menambahkan data' });
        }
    }
}

module.exports = new JenisBarangController();