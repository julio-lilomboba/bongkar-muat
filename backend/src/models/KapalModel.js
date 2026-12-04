const BaseModel = require('../core/BaseModel');

class Kapal extends BaseModel {
    static tableName = 'kapal';
    nama;
    destinasi;
    kapasitas;
    dermaga;
    created_at;

    constructor(data = {}) {
        super(data.id || null);
        this.nama = data.nama || '';
        this.destinasi = data.destinasi || '';
        this.kapasitas = data.kapasitas || '';
        this.dermaga = data.dermaga || '';
        this.created_at = data.created_at || null;
    }

    static formatNamaKapal(raw) {
        const teks = String(raw || '').trim();
        if (!teks) return '';
        if (/^km\./i.test(teks)) {
            const sisa = teks.replace(/^km\.\s*/i, '').trim();
            return sisa ? `KM. ${sisa}` : 'KM.';
        }
        return teks;
    }

    static normalisasiKapasitas(raw) {
        const teks = String(raw || '').trim();
        if (!teks) return null;

        // Satuan kata hanya boleh "Ton" di bagian akhir
        const tanpaSatuan = teks.replace(/\s*ton\s*$/i, '').trim();

        // Bagian nilai hanya boleh angka (0-9) serta simbol titik (.) atau koma (,)
        if (!tanpaSatuan || !/^[0-9.,]+$/.test(tanpaSatuan)) {
            return null;
        }

        const digitSaja = tanpaSatuan.replace(/[^0-9]/g, '');
        if (!digitSaja || Number(digitSaja) <= 0) {
            return null;
        }

        return `${tanpaSatuan} Ton`;
    }

    validate() {
        const namaFormatted = Kapal.formatNamaKapal(this.nama);
        const destinasiBersih = String(this.destinasi || '').trim();
        const kapasitasFormatted = Kapal.normalisasiKapasitas(this.kapasitas);
        const dermagaBersih = String(this.dermaga || '').trim();

        if (!namaFormatted || !/^KM\.\s+[A-Za-z0-9].*$/.test(namaFormatted)) {
            throw new Error('Format nama kapal harus diawali dengan "KM." diikuti nama kapal (contoh: KM. Binaiya)');
        }

        if (!destinasiBersih || /[0-9]/.test(destinasiBersih) || !/[A-Za-z]/.test(destinasiBersih)) {
            throw new Error('Destinasi hanya boleh berisi kata dan simbol tanpa angka (contoh: Manado-Melong)');
        }

        if (!kapasitasFormatted) {
            throw new Error('Kapasitas kapal harus lebih dari 0 dengan angka, simbol (. atau ,), dan satuan Ton (contoh: 1.200 Ton)');
        }

        if (!dermagaBersih) {
            throw new Error('Lokasi dermaga wajib dipilih');
        }

        this.nama = namaFormatted;
        this.destinasi = destinasiBersih;
        this.kapasitas = kapasitasFormatted;
        this.dermaga = dermagaBersih;
        return true;
    }

    static async findAll() {
        const result = await this.db.query(
            `SELECT * FROM ${this.tableName} ORDER BY id ASC`
        );
        return result.rows.map(row => new Kapal(row));
    }

    static async findById(id) {
        const result = await this.db.query(
            `SELECT * FROM ${this.tableName} WHERE id = $1`,
            [id]
        );
        if (result.rows.length === 0) return null;
        return new Kapal(result.rows[0]);
    }

    async save() {
        this.validate();
        const result = await Kapal.db.query(
            `INSERT INTO ${Kapal.tableName} (nama, destinasi, kapasitas, dermaga)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [this.nama, this.destinasi, this.kapasitas, this.dermaga]
        );
        return new Kapal(result.rows[0]);
    }

    async update() {
        this.validate();
        const result = await Kapal.db.query(
            `UPDATE ${Kapal.tableName}
             SET nama = $1, destinasi = $2, kapasitas = $3, dermaga = $4
             WHERE id = $5 RETURNING *`,
            [this.nama, this.destinasi, this.kapasitas, this.dermaga, this.id]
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