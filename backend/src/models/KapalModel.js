const BaseModel = require('../core/BaseModel');

class Kapal extends BaseModel {
    // Atribut kelas
    static tableName = 'kapal';
    nama;
    dermaga;
    kapasitas;

    constructor(data = {}) {
        super(data.id || null);
        this.nama = data.nama || '';
        this.dermaga = data.dermaga || '';
        this.kapasitas = Number(data.kapasitas) || 0;
    }

    validate() {
        if (!this.nama.trim() || !this.dermaga.trim()) {
            throw new Error('Nama kapal dan dermaga wajib diisi');
        }
        if (this.kapasitas <= 0) {
            throw new Error('Kapasitas kapal harus lebih dari 0 Ton');
        }
        return true;
    }

    static async findAll() {
        const result = await this.db.query(
            `SELECT * FROM ${this.tableName} ORDER BY id DESC`
        );
        return result.rows;
    }

    async save() {
        this.validate();
        const result = await Kapal.db.query(
            `INSERT INTO ${Kapal.tableName} (nama, dermaga, kapasitas)
             VALUES ($1, $2, $3) RETURNING *`,
            [this.nama.trim(), this.dermaga.trim(), this.kapasitas]
        );
        return new Kapal(result.rows[0]);
    }

    async update() {
        this.validate();
        const result = await Kapal.db.query(
            `UPDATE ${Kapal.tableName}
             SET nama = $1, dermaga = $2, kapasitas = $3
             WHERE id = $4 RETURNING *`,
            [this.nama.trim(), this.dermaga.trim(), this.kapasitas, this.id]
        );
        if (result.rows.length === 0) {
            throw new Error('Data kapal tidak ditemukan');
        }
        return new Kapal(result.rows[0]);
    }

    static async delete(id) {
        await this.db.query(`DELETE FROM ${this.tableName} WHERE id = $1`, [id]);
        return true;
    }
}

module.exports = Kapal;