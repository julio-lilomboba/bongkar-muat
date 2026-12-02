const db = require('../config/db');

class KegiatanModel {
    static async create(data) {
        const query = `
            INSERT INTO kegiatan (nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, petugas_id) 
            VALUES ($1, $2, $3, $4, $5) RETURNING *
        `;
        const values = [data.nama_kapal, data.jenis_kegiatan, data.jenis_barang, data.berat_ton, data.petugas_id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async getAll() {
        const result = await db.query('SELECT * FROM kegiatan ORDER BY created_at DESC');
        return result.rows;
    }
}

module.exports = KegiatanModel;