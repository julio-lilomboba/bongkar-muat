const db = require('../config/db');

class KegiatanModel {
    // Simpan data baru (dari Petugas Lapangan)
    static async create(data) {
        const query = `
            INSERT INTO kegiatan (nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, petugas_id, status) 
            VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING *
        `;
        const values = [data.nama_kapal, data.jenis_kegiatan, data.jenis_barang, data.berat_ton, data.petugas_id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Ambil semua data (untuk tabel verifikasi dan laporan)
    static async getAll() {
        const query = `
            SELECT k.*, u.nama_lengkap as nama_petugas 
            FROM kegiatan k
            LEFT JOIN users u ON k.petugas_id = u.id
            ORDER BY k.created_at DESC
        `;
        const result = await db.query(query);
        return result.rows;
    }

    // Update status verifikasi (Terima / Tolak)
    static async updateStatus(id, status, catatan) {
        const query = `
            UPDATE kegiatan 
            SET status = $1, catatan = $2 
            WHERE id = $3 RETURNING *
        `;
        const result = await db.query(query, [status, catatan, id]);
        return result.rows[0];
    }
        // Tambahkan method ini di dalam class KegiatanModel
    static async getByPetugasId(petugas_id) {
        const query = `
            SELECT * FROM kegiatan 
            WHERE petugas_id = $1 
            ORDER BY created_at DESC
        `;
        const result = await db.query(query, [petugas_id]);
        return result.rows;
    }
}

module.exports = KegiatanModel;