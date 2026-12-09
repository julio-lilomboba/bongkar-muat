const BaseModel = require('../core/BaseModel');

class User extends BaseModel {
    // Atribut statis & atribut objek (di luar method)
    static tableName = 'users';
    username;
    nama_lengkap;
    role;
    #password; // Enkapsulasi: atribut private tidak terekspos langsung

    constructor(data = {}) {
        super(data.id || null);
        this.username = data.username || '';
        this.nama_lengkap = data.nama_lengkap || '';
        this.role = data.role || 'petugas_lapangan';
        this.#password = data.password || '';
    }

    // Override method validate() dari BaseModel
    validate() {
        if (!this.username.trim() || !this.nama_lengkap.trim()) {
            throw new Error('Nama pengguna dan nama lengkap wajib diisi');
        }
        if (/\s/.test(this.username.trim())) {
            throw new Error('Username tidak boleh mengandung spasi');
        }
        return true;
    }

    verifyPassword(inputPassword) {
        return this.#password === inputPassword;
    }

    // Otomatis menyembunyikan password saat objek dikirim via res.json()
    toJSON() {
        return {
            id: this.id,
            username: this.username,
            nama_lengkap: this.nama_lengkap,
            role: this.role
        };
    }

    
     static async findByUsername(username) {
        const result = await this.db.query(
            `SELECT * FROM ${this.tableName} WHERE username = $1`,
            [username]
        );
        return result.rows[0] ? new User(result.rows[0]) : null;
    }

    static async findById(id) {
        const row = await super.findById(id);
        return row ? new User(row) : null;
    }

    async updateProfil() {
        this.validate();

        const cekDuplikat = await User.db.query(
            `SELECT id FROM ${User.tableName} WHERE LOWER(username) = LOWER($1) AND id != $2`,
            [this.username.trim(), this.id]
        );
        if (cekDuplikat.rows.length > 0) {
            throw new Error('Nama pengguna sudah dipakai oleh akun lain');
        }

        const result = await User.db.query(
            `UPDATE ${User.tableName}
             SET username = $1, nama_lengkap = $2
             WHERE id = $3
             RETURNING id, username, role, nama_lengkap`,
            [this.username.trim(), this.nama_lengkap.trim(), this.id]
        );

        if (result.rows.length === 0) {
            throw new Error('Data akun tidak ditemukan');
        }
        return new User(result.rows[0]);
    }

    async updatePassword(passwordLama, passwordBaru) {
        if (!this.verifyPassword(passwordLama)) {
            throw new Error('Kata sandi saat ini tidak sesuai');
        }
        if (!passwordBaru || passwordBaru.length < 6) {
            throw new Error('Kata sandi baru minimal 6 karakter');
        }

        await User.db.query(
            `UPDATE ${User.tableName} SET password = $1 WHERE id = $2`,
            [passwordBaru, this.id]
        );
        this.#password = passwordBaru;
        return true;
    }

    // --- KELOLA AKUN PETUGAS LAPANGAN ---
// ada hapus static
    static async findAllPetugasLapangan() {
        const result = await this.db.query(
            `SELECT id, username, nama_lengkap, role
             FROM ${this.tableName}
             WHERE role = 'petugas_lapangan'
             ORDER BY id ASC`
        );
        return result.rows.map(row => new User(row));
    }

    async savePetugasLapangan() {
        this.validate();
        if (!this.#password || this.#password.length < 6) {
            throw new Error('Kata sandi petugas baru minimal 6 karakter');
        }

        const cekDuplikat = await User.db.query(
            `SELECT id FROM ${User.tableName} WHERE LOWER(username) = LOWER($1)`,
            [this.username.trim()]
        );
        if (cekDuplikat.rows.length > 0) {
            throw new Error('Username sudah terdaftar, gunakan username lain');
        }

        const result = await User.db.query(
            `INSERT INTO ${User.tableName} (username, password, nama_lengkap, role)
             VALUES ($1, $2, $3, 'petugas_lapangan')
             RETURNING id, username, nama_lengkap, role`,
            [this.username.trim(), this.#password, this.nama_lengkap.trim()]
        );

        return new User(result.rows[0]);
    }

    async updatePetugasLapangan() {
        this.validate();

        const cekDuplikat = await User.db.query(
            `SELECT id FROM ${User.tableName} WHERE LOWER(username) = LOWER($1) AND id != $2`,
            [this.username.trim(), this.id]
        );
        if (cekDuplikat.rows.length > 0) {
            throw new Error('Username sudah dipakai oleh akun lain');
        }

        let result;
        if (this.#password) {
            if (this.#password.length < 6) {
                throw new Error('Kata sandi baru minimal 6 karakter');
            }
            result = await User.db.query(
                `UPDATE ${User.tableName}
                 SET username = $1, nama_lengkap = $2, password = $3
                 WHERE id = $4 AND role = 'petugas_lapangan'
                 RETURNING id, username, nama_lengkap, role`,
                [this.username.trim(), this.nama_lengkap.trim(), this.#password, this.id]
            );
        } else {
            result = await User.db.query(
                `UPDATE ${User.tableName}
                 SET username = $1, nama_lengkap = $2
                 WHERE id = $3 AND role = 'petugas_lapangan'
                 RETURNING id, username, nama_lengkap, role`,
                [this.username.trim(), this.nama_lengkap.trim(), this.id]
            );
        }

        if (result.rows.length === 0) {
            throw new Error('Data petugas lapangan tidak ditemukan');
        }
        return new User(result.rows[0]);
    }

    static async deletePetugasLapangan(id) {
        try {
            const result = await this.db.query(
                `DELETE FROM ${this.tableName} WHERE id = $1 AND role = 'petugas_lapangan'`,
                [id]
            );
            if (result.rowCount === 0) {
                throw new Error('Data petugas lapangan tidak ditemukan');
            }
            return true;
        } catch (error) {
            if (error.code === '23503') {
                throw new Error('Akun petugas tidak dapat dihapus karena sudah memiliki riwayat pencatatan kegiatan');
            }
            throw error;
        }
    }
}

module.exports = User;