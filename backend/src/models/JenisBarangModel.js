const BaseModel = require('../core/BaseModel');

class JenisBarang extends BaseModel {
    // Atribut statis & atribut objek (di luar method)
    static tableName = 'jenis_barang';
    nama;
    kemasan;
    faktor_berat;
    harga;
    kategori;
    created_at;

    constructor(data = {}) {
        super(data.id || null);
        this.nama = data.nama || '';
        this.kemasan = data.kemasan || '';
        this.faktor_berat = Number(data.faktor_berat) || 0;
        this.harga = Number(data.harga) || 0;
        this.kategori = data.kategori || 'Umum';
        this.created_at = data.created_at || null;
    }

    // Override method validate() dari BaseModel (Polimorfisme)
    validate() {
        const namaBersih = this.nama.trim();
        const kemasanBersih = this.kemasan.trim().replace(/\s{2,}/g, ' ');

        if (!namaBersih || !kemasanBersih) {
            throw new Error('Jenis barang dan satuan kemasan wajib diisi');
        }
        if (!/^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(kemasanBersih)) {
            throw new Error('Satuan kemasan hanya boleh menggunakan huruf dan spasi tanpa angka atau simbol');
        }
        if (this.faktor_berat <= 0) {
            throw new Error('Berat per kemasan (Ton) harus lebih dari 0');
        }
        if (this.harga < 0) {
            throw new Error('Harga per kemasan tidak boleh bernilai negatif');
        }
        return true;
    }

    static async findAll() {
        const result = await this.db.query(
            `SELECT * FROM ${this.tableName} ORDER BY id DESC`
        );
        return result.rows.map(row => new JenisBarang(row));
    }

    async save() {
        this.validate();
        const result = await JenisBarang.db.query(
            `INSERT INTO ${JenisBarang.tableName} (nama, kemasan, faktor_berat, harga, kategori)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [
                this.nama.trim(),
                this.kemasan.trim().replace(/\s{2,}/g, ' '),
                this.faktor_berat,
                this.harga,
                this.kategori.trim() || 'Umum'
            ]
        );
        return new JenisBarang(result.rows[0]);
    }

    async update() {
        this.validate();
        const result = await JenisBarang.db.query(
            `UPDATE ${JenisBarang.tableName}
             SET nama = $1, kemasan = $2, faktor_berat = $3, harga = $4, kategori = $5
             WHERE id = $6 RETURNING *`,
            [
                this.nama.trim(),
                this.kemasan.trim().replace(/\s{2,}/g, ' '),
                this.faktor_berat,
                this.harga,
                this.kategori.trim() || 'Umum',
                this.id
            ]
        );
        if (result.rows.length === 0) {
            throw new Error('Data jenis barang tidak ditemukan');
        }
        return new JenisBarang(result.rows[0]);
    }

    static async delete(id) {
        await this.db.query(`DELETE FROM ${this.tableName} WHERE id = $1`, [id]);
        return true;
    }
}

module.exports = JenisBarang;