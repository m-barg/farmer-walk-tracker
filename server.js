'use strict';
const express = require('express');
const path    = require('path');
const db      = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── helpers ──────────────────────────────────────────────────────────────────
function rowToSession(r) {
  return {
    id:     r.id,
    date:   r.date,
    poids:  r.poids,
    series: [r.serie1 || '', r.serie2 || '', r.serie3 || '', r.serie4 || ''],
    notes:  r.notes  || '',
    statut: r.statut
  };
}

function nextId() {
  const last = db.prepare("SELECT id FROM sessions ORDER BY created_at DESC, id DESC LIMIT 1").get();
  if (!last) return 'SW-001';
  const n = parseInt((last.id || 'SW-0').split('-')[1], 10) || 0;
  return 'SW-' + String(n + 1).padStart(3, '0');
}

// ── GET /api/sessions ────────────────────────────────────────────────────────
app.get('/api/sessions', (req, res) => {
  const rows = db.prepare('SELECT * FROM sessions ORDER BY date DESC, id DESC').all();
  res.json(rows.map(rowToSession));
});

// ── GET /api/sessions/:id ─────────────────────────────────────────────────────
app.get('/api/sessions/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(rowToSession(row));
});

// ── POST /api/sessions ───────────────────────────────────────────────────────
app.post('/api/sessions', (req, res) => {
  const { date, poids = 24, series = [], notes = '', statut = 'En cours' } = req.body;
  if (!date) return res.status(400).json({ error: 'date required' });
  const id = nextId();
  db.prepare(`
    INSERT INTO sessions (id, date, poids, serie1, serie2, serie3, serie4, notes, statut)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, date, poids, series[0]||'', series[1]||'', series[2]||'', series[3]||'', notes, statut);
  const row = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
  res.status(201).json(rowToSession(row));
});

// ── PUT /api/sessions/:id ─────────────────────────────────────────────────────
app.put('/api/sessions/:id', (req, res) => {
  const { date, poids, series, notes, statut } = req.body;
  const existing = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare(`
    UPDATE sessions SET
      date   = ?,
      poids  = ?,
      serie1 = ?,
      serie2 = ?,
      serie3 = ?,
      serie4 = ?,
      notes  = ?,
      statut = ?
    WHERE id = ?
  `).run(
    date   ?? existing.date,
    poids  ?? existing.poids,
    series ? (series[0]||'') : existing.serie1,
    series ? (series[1]||'') : existing.serie2,
    series ? (series[2]||'') : existing.serie3,
    series ? (series[3]||'') : existing.serie4,
    notes  ?? existing.notes,
    statut ?? existing.statut,
    req.params.id
  );
  const row = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
  res.json(rowToSession(row));
});

// ── DELETE /api/sessions/:id ──────────────────────────────────────────────────
app.delete('/api/sessions/:id', (req, res) => {
  const info = db.prepare('DELETE FROM sessions WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// ── GET /api/export.csv ───────────────────────────────────────────────────────
app.get('/api/export.csv', (req, res) => {
  const rows = db.prepare('SELECT * FROM sessions ORDER BY date ASC').all();
  const header = 'Date,Seance N,Poids (kg),Serie 1,Serie 2,Serie 3,Serie 4,Notes,Statut\n';
  const lines  = rows.map(r =>
    [r.date, r.id, r.poids, r.serie1, r.serie2, r.serie3, r.serie4,
     (r.notes||'').replace(/,/g,';'), r.statut].join(',')
  ).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="farmer_walk_export.csv"');
  res.send(header + lines);
});

app.listen(PORT, () => console.log(`🏋️  Farmer Walk Tracker running on http://localhost:${PORT}`));
