const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Endpoint Ringkasan Dashboard
router.get('/ringkasan', verifyToken, authorizeRole(['petugas_operasional']), async (req, res) => {
    try {
        // Menggunakan sintaks PostgreSQL (CURRENT_DATE)
       // Ubah bagian agregasi di GET /ringkasan
const resultHari = await db.query(`
    SELECT COUNT(*) AS total,
           COALESCE(SUM(CASE WHEN jenis_kegiatan = 'bongkar' THEN 1 ELSE 0 END), 0) AS bongkar,
           COALESCE(SUM(CASE WHEN jenis_kegiatan = 'muat' THEN 1 ELSE 0 END), 0) AS muat,
           COALESCE(SUM(CASE WHEN status != 'ditolak' THEN berat_ton ELSE 0 END), 0) AS total_berat,
           COALESCE(SUM(CASE WHEN status = 'disetujui' THEN berat_ton ELSE 0 END), 0) AS berat_terverifikasi
    FROM kegiatan
    WHERE DATE(created_at) = CURRENT_DATE
`);

        const resultKapal = await db.query(`SELECT COUNT(*) AS bersandar FROM kapal`);

        const resultTerbaru = await db.query(`
            SELECT id, nama_kapal, jenis_kegiatan, berat_ton, created_at 
            FROM kegiatan 
            ORDER BY created_at DESC LIMIT 8
        `);

        res.json({
            ...resultHari.rows[0],
            kapal_bersandar: resultKapal.rows[0].bersandar,
            terbaru: resultTerbaru.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal mengambil data ringkasan' });
    }
});

// Rekap per kapal
router.get('/rekap-kapal', verifyToken, authorizeRole(['petugas_operasional']), async (req, res) => {
    try {
        const result = await db.query(`
            SELECT nama_kapal, 
                   COUNT(*) AS jumlah_kegiatan,
                   SUM(berat_ton) AS total_berat
            FROM kegiatan
            GROUP BY nama_kapal ORDER BY nama_kapal
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil rekap kapal' });
    }
});

module.exports = router;