CREATE TABLE IF NOT EXISTS kegiatan (
    id SERIAL PRIMARY KEY,
    nama_kapal VARCHAR(100) NOT NULL,
    jenis_kegiatan VARCHAR(20) NOT NULL CHECK (jenis_kegiatan IN ('bongkar', 'muat')),
    jenis_barang VARCHAR(100) NOT NULL,
    berat_ton DECIMAL(10,2) NOT NULL,
    petugas_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_petugas FOREIGN KEY (petugas_id) REFERENCES users(id)
);