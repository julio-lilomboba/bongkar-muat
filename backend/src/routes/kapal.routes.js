const router = require('express').Router();
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');

const STATUS = ['bersandar', 'berlayar'];

function bersihkan(body = {}) {
  const nama = String(body.nama || '').trim();
  const dermaga = String(body.dermaga || '').trim();
  const status = body.status || 'bersandar';
  if (!nama) return { error: 'Nama kapal wajib diisi' };
  if (nama.length > 100) return { error: 'Nama kapal maksimal 100 karakter' };
  if (!STATUS.includes(status)) return { error: 'Status kapal tidak valid' };
  return { data: { nama, dermaga, status } };
}

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query('SELECT id, nama, dermaga, status FROM kapal ORDER BY nama');
  res.json(rows);
});

router.post('/', auth, role('operasional'), async (req, res) => {
  const { data, error } = bersihkan(req.body);
  if (error) return res.status(400).json({ message: error });
  const [r] = await db.query('INSERT INTO kapal (nama, dermaga, status) VALUES (?, ?, ?)', [
    data.nama, data.dermaga, data.status,
  ]);
  res.status(201).json({ id: r.insertId, ...data });
});

router.put('/:id', auth, role('operasional'), async (req, res) => {
  const { data, error } = bersihkan(req.body);
  if (error) return res.status(400).json({ message: error });
  const [r] = await db.query('UPDATE kapal SET nama = ?, dermaga = ?, status = ? WHERE id = ?', [
    data.nama, data.dermaga, data.status, req.params.id,
  ]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Kapal tidak ditemukan' });
  res.json({ id: Number(req.params.id), ...data });
});

router.delete('/:id', auth, role('operasional'), async (req, res) => {
  const [r] = await db.query('DELETE FROM kapal WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Kapal tidak ditemukan' });
  res.json({ message: 'Kapal dihapus' });
});

module.exports = router;
