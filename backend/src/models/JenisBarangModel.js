const db = require('../config/db');

class JenisBarangModel {
    static async getAll() {
        const result = await db.query('SELECT * FROM jenis_barang ORDER BY id DESC');
        return result.rows;
    }

    static async create(nama, kategori) {
        const query = 'INSERT INTO jenis_barang (nama, kategori) VALUES ($1, $2) RETURNING *';
        const result = await db.query(query, [nama, kategori]);
        return result.rows[0];
    }
}

module.exports = JenisBarangModel;