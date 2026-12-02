const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth.routes');
// const jenisBarangRoutes = require('./routes/jenisBarang.routes'); // Nanti jika sudah dibuat
// const kapalRoutes = require('./routes/kapal.routes');
// ... kode sebelumnya ...
const kegiatanRoutes = require('./routes/kegiatan.routes'); 


 
// ... kode selanjutnya ...
// const kegiatanRoutes = require('./routes/kegiatan.routes');
// const laporanRoutes = require('./routes/laporan.routes');

app.use('/api/auth', authRoutes);
app.use('/api/kegiatan', kegiatanRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});