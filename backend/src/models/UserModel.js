const db = require('../config/db');

class UserModel {
    static async findByUsername(username) {
        const query = 'SELECT * FROM users WHERE username = $1';
        const result = await db.query(query, [username]);
        return result.rows[0];
    }
}

module.exports = UserModel;