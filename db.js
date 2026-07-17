const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'data.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id        TEXT PRIMARY KEY,
    date      TEXT NOT NULL,
    poids     REAL NOT NULL DEFAULT 24,
    serie1    TEXT DEFAULT '',
    serie2    TEXT DEFAULT '',
    serie3    TEXT DEFAULT '',
    serie4    TEXT DEFAULT '',
    notes     TEXT DEFAULT '',
    statut    TEXT NOT NULL DEFAULT 'En cours',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Seed historical data if empty
const count = db.prepare('SELECT COUNT(*) as n FROM sessions').get();
if (count.n === 0) {
  const insert = db.prepare(`
    INSERT INTO sessions (id, date, poids, serie1, serie2, serie3, serie4, notes, statut)
    VALUES (@id, @date, @poids, @serie1, @serie2, @serie3, @serie4, @notes, @statut)
  `);
  insert.run({ id: 'SW-001', date: '2025-07-10', poids: 24, serie1: '1min14', serie2: '1min04', serie3: '52s',    serie4: '', notes: '', statut: 'Terminée' });
  insert.run({ id: 'SW-002', date: '2025-07-13', poids: 24, serie1: '1min06', serie2: '1min04', serie3: '1min09', serie4: '', notes: '', statut: 'Terminée' });
}

module.exports = db;
