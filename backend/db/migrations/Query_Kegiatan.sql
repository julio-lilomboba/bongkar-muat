CREATE TABLE IF NOT EXISTS kegiatan (
    id SERIAL PRIMARY KEY,
    nama_kapal VARCHAR(100) NOT NULL,
    jenis_kegiatan VARCHAR(50) NOT NULL,
    jenis_barang VARCHAR(100) NOT NULL,
    berat_ton DECIMAL(10,2) NOT NULL,
    petugas_id INTEGER REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending',
    catatan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);