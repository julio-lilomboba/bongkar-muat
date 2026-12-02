const router = require('express').Router();
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');

function bersihkan(body = {}) {
  const nama = String(body.nama || '').trim();
  if (!nama) return { error: 'Nama jenis barang wajib diisi' };
  if (nama.length > 100) return { error: 'Nama jenis barang maksimal 100 karakter' };
  return { data: { nama } };
}

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query('SELECT id, nama FROM jenis_barang ORDER BY nama');
  res.json(rows);
});

router.post('/', auth, role('operasional'), async (req, res) => {
  const { data, error } = bersihkan(req.body);
  if (error) return res.status(400).json({ message: error });
  const [r] = await db.query('INSERT INTO jenis_barang (nama) VALUES (?)', [data.nama]);
  res.status(201).json({ id: r.insertId, ...data });
});

router.put('/:id', auth, role('operasional'), async (req, res) => {
  const { data, error } = bersihkan(req.body);
  if (error) return res.status(400).json({ message: error });
  const [r] = await db.query('UPDATE jenis_barang SET nama = ? WHERE id = ?', [data.nama, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Jenis barang tidak ditemukan' });
  res.json({ id: Number(req.params.id), ...data });
});

router.delete('/:id', auth, role('operasional'), async (req, res) => {
  const [r] = await db.query('DELETE FROM jenis_barang WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Jenis barang tidak ditemukan' });
  res.json({ message: 'Jenis barang dihapus' });
});

module.exports = router;
