const db = require('../../src/config/db');

const seedUsers = async () => {
    try {
        await db.query('DELETE FROM users');

               const users = [
            { username: 'operasional', password: 'password123', role: 'petugas_operasional', nama_lengkap: 'Operasional' },
            { username: 'lapangan', password: 'password123', role: 'petugas_lapangan', nama_lengkap: 'lapangan' },
        ];

        for (let user of users) {
            await db.query(
                'INSERT INTO users (username, password, role, nama_lengkap) VALUES ($1, $2, $3, $4)',
                [user.username, user.password, user.role, user.nama_lengkap]
            );
        }
        console.log('✅ Seed users berhasil dimasukkan!');
        process.exit();
    } catch (error) {
        console.error('❌ Gagal seed users:', error);
        process.exit(1);
    }
};

seedUsers();