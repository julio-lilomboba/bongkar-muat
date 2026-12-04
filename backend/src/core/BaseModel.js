const db = require('../config/db');

class BaseModel {
    // Atribut statis tingkat kelas
    static db = db;
    static tableName = '';

    constructor(id = null) {
        this.id = id;
    }

    // Method dasar yang akan di-override oleh kelas anak (Polimorfisme)
    validate() {
        return true;
    }

    static async findById(id) {
        const result = await this.db.query(
            `SELECT * FROM ${this.tableName} WHERE id = $1`,
            [id]
        );
        return result.rows[0] || null;
    }
}

module.exports = BaseModel;