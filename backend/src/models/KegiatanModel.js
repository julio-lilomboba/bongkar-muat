const BaseModel = require('../core/BaseModel');

class Kegiatan extends BaseModel {
    // Atribut kelas sesuai Class Diagram
    static tableName = 'kegiatan';
    petugas_id;
    nama_kapal;
    jenis_kegiatan;
    jenis_barang;
    berat_ton;
    status;
    catatan;
    created_at;

    constructor(data = {}) {
        super(data.id || null);
        this.petugas_id = data.petugas_id || null;
        this.nama_kapal = data.nama_kapal || '';
        this.jenis_kegiatan = data.jenis_kegiatan || '';
        this.jenis_barang = data.jenis_barang || '';
        this.berat_ton = Number(data.berat_ton) || 0;
        this.status = data.status || 'pending';
        this.catatan = data.catatan || '';
        this.created_at = data.created_at || null;
    }

    // Override method validate() dari BaseModel (Polimorfisme)
    validate() {
        if (!this.nama_kapal || !this.jenis_kegiatan || !this.jenis_barang) {
            throw new Error('Data kapal, jenis kegiatan, dan rincian barang wajib diisi');
        }
        if (this.berat_ton <= 0) {
            throw new Error('Berat tonase harus lebih dari 0');
        }
        return true;
    }

    async save() {
        this.validate();
        const result = await Kegiatan.db.query(
            `INSERT INTO ${Kegiatan.tableName}
             (petugas_id, nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, status, catatan)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [
                this.petugas_id,
                this.nama_kapal,
                this.jenis_kegiatan,
                this.jenis_barang,
                this.berat_ton,
                this.status,
                this.catatan
            ]
        );
        return new Kegiatan(result.rows[0]);
    }

    // Simpan banyak barang sekaligus dalam satu kapal (POST /api/kegiatan/bulk)
    static async saveBulk(petugasId, payload) {
        const rawItems = Array.isArray(payload)
            ? payload
            : (Array.isArray(payload?.items) ? payload.items : []);

        if (rawItems.length === 0) {
            throw new Error('Daftar barang tidak boleh kosong');
        }

        const daftarKegiatan = rawItems.map(item => new Kegiatan({
            petugas_id: petugasId,
            nama_kapal: item.nama_kapal || payload.nama_kapal,
            jenis_kegiatan: item.jenis_kegiatan || payload.jenis_kegiatan,
            jenis_barang: item.jenis_barang,
            berat_ton: item.berat_ton,
            catatan: item.catatan !== undefined ? item.catatan : (payload.catatan || '')
        }));

        daftarKegiatan.forEach(k => k.validate());

        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const hasilSimpan = [];

            for (const k of daftarKegiatan) {
                const res = await client.query(
                    `INSERT INTO ${this.tableName}
                     (petugas_id, nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, status, catatan)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)
                     RETURNING *`,
                    [
                        k.petugas_id,
                        k.nama_kapal,
                        k.jenis_kegiatan,
                        k.jenis_barang,
                        k.berat_ton,
                        k.status,
                        k.catatan
                    ]
                );
                hasilSimpan.push(new Kegiatan(res.rows[0]));
            }

            await client.query('COMMIT');
            return hasilSimpan;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Perbarui seluruh item dalam satu laporan kapal yang ditolak (PUT /api/kegiatan/revisi-bulk)
    static async revisiBulk(petugasId, oldIds, payload) {
        const idsLama = Array.isArray(oldIds)
            ? oldIds.map(id => Number(id)).filter(id => Number.isInteger(id) && id > 0)
            : [];

        if (idsLama.length === 0) {
            throw new Error('ID laporan lama tidak valid');
        }

        const rawItems = Array.isArray(payload) ? payload : [];
        if (rawItems.length === 0) {
            throw new Error('Minimal harus ada 1 barang dalam laporan revisi');
        }

        const daftarKegiatan = rawItems.map(item => new Kegiatan({
            petugas_id: petugasId,
            nama_kapal: item.nama_kapal,
            jenis_kegiatan: item.jenis_kegiatan,
            jenis_barang: item.jenis_barang,
            berat_ton: item.berat_ton,
            catatan: item.catatan || ''
        }));

        daftarKegiatan.forEach(k => k.validate());

        const client = await this.db.connect();
        try {
            await client.query('BEGIN');

            // Hapus baris item lama milik laporan kapal yang ditolak
            await client.query(
                `DELETE FROM ${this.tableName}
                 WHERE id = ANY($1::int[]) AND petugas_id = $2`,
                [idsLama, petugasId]
            );

            // Masukkan ulang seluruh item hasil revisi dengan status menunggu verifikasi ('pending')
            const hasilSimpan = [];
            for (const k of daftarKegiatan) {
                const res = await client.query(
                    `INSERT INTO ${this.tableName}
                     (petugas_id, nama_kapal, jenis_kegiatan, jenis_barang, berat_ton, status, catatan)
                     VALUES ($1, $2, $3, $4, $5, 'pending', $6)
                     RETURNING *`,
                    [
                        k.petugas_id,
                        k.nama_kapal,
                        k.jenis_kegiatan,
                        k.jenis_barang,
                        k.berat_ton,
                        k.catatan
                    ]
                );
                hasilSimpan.push(new Kegiatan(res.rows[0]));
            }

            await client.query('COMMIT');
            return hasilSimpan;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
    async updateRevisi() {
        this.validate();
        const result = await Kegiatan.db.query(
            `UPDATE ${Kegiatan.tableName}
             SET nama_kapal = $1,
                 jenis_kegiatan = $2,
                 jenis_barang = $3,
                 berat_ton = $4,
                 status = 'pending',
                 catatan = $5
             WHERE id = $6 AND petugas_id = $7
             RETURNING *`,
            [
                this.nama_kapal,
                this.jenis_kegiatan,
                this.jenis_barang,
                this.berat_ton,
                this.catatan || 'Revisi dikirim ulang oleh petugas lapangan',
                this.id,
                this.petugas_id
            ]
        );
        if (result.rows.length === 0) {
            throw new Error('Laporan tidak ditemukan atau bukan milik Anda');
        }
        return new Kegiatan(result.rows[0]);
    }

    static async findAllWithPetugas() {
        const result = await this.db.query(
            `SELECT k.*, u.nama_lengkap AS nama_petugas
             FROM ${this.tableName} k
             LEFT JOIN users u ON k.petugas_id = u.id
             ORDER BY k.created_at DESC`
        );
        return result.rows;
    }

    static async findByPetugas(petugasId) {
        const result = await this.db.query(
            `SELECT * FROM ${this.tableName}
             WHERE petugas_id = $1
             ORDER BY created_at DESC`,
            [petugasId]
        );
        return result.rows;
    }

    // Perbarui status verifikasi kegiatan (dipanggil oleh KegiatanController.verifikasi)
    static async updateStatus(id, statusOrPayload, catatan = '') {
        let status = statusOrPayload;
        let catatanInput = catatan;

        if (statusOrPayload && typeof statusOrPayload === 'object') {
            status = statusOrPayload.status;
            catatanInput = statusOrPayload.catatan || '';
        }

        const existing = await this.db.query(
            `SELECT catatan FROM ${this.tableName} WHERE id = $1`,
            [id]
        );
        const catatanLama = existing.rows[0]?.catatan || '';

        let catatanFinal = catatanInput;
        if ((status === 'ditolak' || status === 'rejected') && catatanInput) {
            const indeksRute = catatanLama.indexOf('Asal:');
            const bagianRute = indeksRute !== -1 ? catatanLama.substring(indeksRute) : '';
            catatanFinal = bagianRute
                ? `Alasan Penolakan: ${catatanInput} | ${bagianRute}`
                : catatanInput;
        }

        const res = await this.db.query(
            `UPDATE ${this.tableName}
             SET status = $1, catatan = COALESCE(NULLIF($2, ''), catatan)
             WHERE id = $3
             RETURNING *`,
            [status, catatanFinal, id]
        );
        return res.rows[0] ? new Kegiatan(res.rows[0]) : null;
    }

    static async verifikasi(id, statusOrPayload, catatan = '') {
        return this.updateStatus(id, statusOrPayload, catatan);
    }
}

module.exports = Kegiatan;