const router = require('express').Router();
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');

const TGL = /^\d{4}-\d{2}-\d{2}$/;

// Syarat periode untuk ?dari=YYYY-MM-DD&sampai=YYYY-MM-DD (dipakai di klausa ON pada LEFT JOIN)
function periode(query) {
  const syarat = [];
  const params = [];
  if (TGL.test(query.dari || '')) { syarat.push('k.waktu >= ?'); params.push(`${query.dari} 00:00:00`); }
  if (TGL.test(query.sampai || '')) { syarat.push('k.waktu < DATE_ADD(?, INTERVAL 1 DAY)'); params.push(query.sampai); }
  return { tambahan: syarat.map((s) => ` AND ${s}`).join(''), params };
}

const KOLOM_REKAP = `
  COUNT(k.id) AS jumlah_kegiatan,
  COALESCE(SUM(CASE WHEN k.jenis = 'bongkar' THEN k.jumlah_koli END), 0) AS bongkar_koli,
  COALESCE(SUM(CASE WHEN k.jenis = 'bongkar' THEN k.berat_kg END), 0)    AS bongkar_berat,
  COALESCE(SUM(CASE WHEN k.jenis = 'muat'    THEN k.jumlah_koli END), 0) AS muat_koli,
  COALESCE(SUM(CASE WHEN k.jenis = 'muat'    THEN k.berat_kg END), 0)    AS muat_berat`;

// Ringkasan untuk dashboard (hari ini)
router.get('/ringkasan', auth, role('operasional'), async (req, res) => {
  const [[hari]] = await db.query(`
    SELECT COUNT(*) AS total,
           COALESCE(SUM(jenis = 'bongkar'), 0) AS bongkar,
           COALESCE(SUM(jenis = 'muat'), 0)    AS muat,
           COALESCE(SUM(jumlah_koli), 0)       AS koli
    FROM kegiatan
    WHERE waktu >= CURDATE() AND waktu < CURDATE() + INTERVAL 1 DAY`);
  const [[kapal]] = await db.query(`SELECT COUNT(*) AS bersandar FROM kapal WHERE status = 'bersandar'`);
  const [terbaru] = await db.query(`
    SELECT k.id, kp.nama AS kapal, k.jenis, jb.nama AS jenis_barang, k.jumlah_koli, k.berat_kg,
           DATE_FORMAT(k.waktu, '%Y-%m-%dT%H:%i:%s') AS waktu, u.nama AS dicatat_oleh
    FROM kegiatan k
    JOIN kapal kp ON kp.id = k.kapal_id
    JOIN jenis_barang jb ON jb.id = k.jenis_barang_id
    JOIN users u ON u.id = k.dicatat_oleh
    ORDER BY k.waktu DESC, k.id DESC LIMIT 8`);
  res.json({ ...hari, kapal_bersandar: kapal.bersandar, terbaru });
});

// Rekap per kapal
router.get('/rekap-kapal', auth, role('operasional'), async (req, res) => {
  const { tambahan, params } = periode(req.query);
  const [rows] = await db.query(
    `SELECT kp.id AS kapal_id, kp.nama AS kapal, ${KOLOM_REKAP}
     FROM kapal kp LEFT JOIN kegiatan k ON k.kapal_id = kp.id${tambahan}
     GROUP BY kp.id, kp.nama ORDER BY kp.nama`,
    params
  );
  res.json(rows);
});

// Rekap per jenis barang
router.get('/rekap-barang', auth, role('operasional'), async (req, res) => {
  const { tambahan, params } = periode(req.query);
  const [rows] = await db.query(
    `SELECT jb.id AS jenis_barang_id, jb.nama AS jenis_barang, ${KOLOM_REKAP}
     FROM jenis_barang jb LEFT JOIN kegiatan k ON k.jenis_barang_id = jb.id${tambahan}
     GROUP BY jb.id, jb.nama ORDER BY jb.nama`,
    params
  );
  res.json(rows);
});

module.exports = router;
