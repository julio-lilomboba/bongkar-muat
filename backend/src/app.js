const express = require('express');
const cors = require('cors');
require('dotenv').config();

// INI BARIS YANG PALING PENTING (Jangan sampai terhapus)
const app = express(); 

// Middleware
app.use(cors());
app.use(express.json());

// Import Routes
const authRoutes = require('./routes/auth.routes');
const kapalRoutes = require('./routes/kapal.routes');
const kegiatanRoutes = require('./routes/kegiatan.routes');
const jenisBarangRoutes = require('./routes/jenisBarang.routes');
const laporanRoutes = require('./routes/laporan.routes');

// Daftarkan Routes
app.use('/api/auth', authRoutes);
app.use('/api/kapal', kapalRoutes);
app.use('/api/kegiatan', kegiatanRoutes);
app.use('/api/jenis-barang', jenisBarangRoutes);
app.use('/api/laporan', laporanRoutes);

// Jalankan Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di port ${PORT}`);
});