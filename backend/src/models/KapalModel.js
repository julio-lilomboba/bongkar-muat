const db = require('../config/db');

class KapalModel {
    static async getAll() {
        const result = await db.query('SELECT * FROM kapal ORDER BY id DESC');
        return result.rows;
    }

    static async create(data) {
        const query = `INSERT INTO kapal (nama, destinasi, kapasitas, dermaga) VALUES ($1, $2, $3, $4) RETURNING *`;
        const values = [data.nama, data.destinasi, data.kapasitas, data.dermaga];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async update(id, data) {
        const query = `UPDATE kapal SET nama=$1, destinasi=$2, kapasitas=$3, dermaga=$4 WHERE id=$5 RETURNING *`;
        const values = [data.nama, data.destinasi, data.kapasitas, data.dermaga, id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async delete(id) {
        const query = 'DELETE FROM kapal WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }
}

module.exports = KapalModel;