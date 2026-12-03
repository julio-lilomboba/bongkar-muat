// backend/src/controllers/KegiatanController.js
const db = require('../config/db');
const KegiatanModel = require('../models/KegiatanModel');

class KegiatanController {
    // Simpan 1 data kegiatan (POST /api/kegiatan)
    async create(req, res) {
        try {
            const { nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, catatan } = req.body;

            if (!nama_kapal || !jenis_kegiatan || !jenis_barang || berat_ton == null) {
                return res.status(400).json({ message: 'Data kegiatan belum lengkap' });
            }

            const data = {
                nama_kapal: nama_kapal.trim(),
                jenis_kegiatan,
                jenis_barang: jenis_barang.trim(),
                berat_ton: Number(berat_ton),
                catatan: catatan || null,
                status: 'pending',
                petugas_id: req.user.id
            };

            const result = await KegiatanModel.create(data);
            res.status(201).json({ message: 'Laporan berhasil dikirim!', data: result });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal mengirim laporan' });
        }
    }

    // Simpan banyak barang sekaligus secara atomik (POST /api/kegiatan/bulk)
    async createBulk(req, res) {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: 'Daftar barang tidak boleh kosong' });
        }

        const client = await db.connect();
        try {
            await client.query('BEGIN');
            const insertedRows = [];

            for (const item of items) {
                if (!item.nama_kapal || !item.jenis_kegiatan || !item.jenis_barang || item.berat_ton == null) {
                    throw new Error('Terdapat item barang dengan data yang tidak lengkap');
                }

                const query = `
                    INSERT INTO kegiatan (nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, petugas_id, status, catatan)
                    VALUES ($1, $2, $3, $4, $5, 'pending', $6)
                    RETURNING *
                `;
                const values = [
                    item.nama_kapal.trim(),
                    item.jenis_kegiatan,
                    item.jenis_barang.trim(),
                    Number(item.berat_ton),
                    req.user.id,
                    item.catatan || null
                ];

                const result = await client.query(query, values);
                insertedRows.push(result.rows[0]);
            }

            await client.query('COMMIT');
            res.status(201).json({
                message: `${insertedRows.length} rincian barang berhasil dikirim!`,
                data: insertedRows
            });
        } catch (error) {
            await client.query('ROLLBACK');
            console.error(error);
            res.status(500).json({ message: error.message || 'Gagal mengirim laporan massal' });
        } finally {
            client.release();
        }
    }

    // Ambil semua data (GET /api/kegiatan)
    async getAll(req, res) {
        try {
            const data = await KegiatanModel.getAll();
            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal mengambil data kegiatan' });
        }
    }

    // Verifikasi laporan oleh PO (PUT /api/kegiatan/:id/verifikasi)
    async verifikasi(req, res) {
        try {
            const { status, catatan } = req.body;
            // Sesuaikan daftar status ini dengan value tombol di Verifikasi.html
            const allowedStatus = ['disetujui', 'ditolak', 'verified', 'rejected'];

            if (!allowedStatus.includes(status)) {
                return res.status(400).json({ message: 'Status verifikasi tidak valid' });
            }

            const updated = await KegiatanModel.updateStatus(req.params.id, status, catatan || null);
            if (!updated) {
                return res.status(404).json({ message: 'Data kegiatan tidak ditemukan' });
            }

            res.json({ message: `Laporan berhasil diubah menjadi ${status}`, data: updated });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal memverifikasi laporan' });
        }
    }

    // Riwayat pengiriman PL (GET /api/kegiatan/riwayat)
    async getMyHistory(req, res) {
        try {
            const data = await KegiatanModel.getByPetugasId(req.user.id);
            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal mengambil riwayat pengiriman' });
        }
    }
    // Edit laporan yang ditolak oleh Operasional (PUT /api/kegiatan/:id)
    async updateRevisi(req, res) {
        try {
            const { nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, catatan } = req.body;

            if (!nama_kapal || !jenis_kegiatan || !jenis_barang || berat_ton == null) {
                return res.status(400).json({ message: 'Data perubahan belum lengkap' });
            }

            const updated = await KegiatanModel.updateRevisi(req.params.id, req.user.id, {
                nama_kapal: nama_kapal.trim(),
                jenis_kegiatan,
                jenis_barang: jenis_barang.trim(),
                berat_ton: Number(berat_ton),
                catatan: catatan || 'Hasil revisi petugas lapangan'
            });

            if (!updated) {
                return res.status(404).json({
                    message: 'Laporan tidak ditemukan atau tidak berstatus ditolak'
                });
            }

            res.json({
                message: 'Laporan berhasil diperbarui dan dikirim ulang untuk verifikasi!',
                data: updated
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gagal memperbarui laporan' });
        }
    }
}

module.exports = new KegiatanController();