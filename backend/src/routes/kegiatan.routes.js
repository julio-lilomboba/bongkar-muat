const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth'); // Gunakan satpam (middleware) kita

// Endpoint untuk Petugas Lapangan menyimpan data
router.post('/', verifyToken, async (req, res) => {
    const { nama_kapal, jenis_kegiatan, jenis_barang, berat_ton } = req.body;
    const petugas_id = req.user.id; // Ambil ID petugas dari token yang login

    try {
        const query = `
            INSERT INTO kegiatan (nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, petugas_id) 
            VALUES ($1, $2, $3, $4, $5) RETURNING *
        `;
        const values = [nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, petugas_id];
        
        const result = await db.query(query, values);

        res.status(201).json({
            message: 'Data kegiatan berhasil disimpan!',
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal menyimpan data ke database' });
    }
});

module.exports = router;