const db = require('../config/db');

class KapalModel {
    static async getAll() {
        const result = await db.query('SELECT * FROM kapal ORDER BY id DESC');
        return result.rows;
    }

    static async create(data) {
        const query = `
            INSERT INTO kapal (nama, destinasi, kapasitas, dermaga) 
            VALUES ($1, $2, $3, $4) RETURNING *
        `;
        const values = [data.nama, data.destinasi, data.kapasitas, data.dermaga];
        const result = await db.query(query, values);
        return result.rows[0];
    }
}

module.exports = KapalModel;