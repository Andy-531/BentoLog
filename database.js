const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const db = new DatabaseSync(process.env.DB_PATH || path.join(__dirname, 'prices.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS prices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    name TEXT NOT NULL,
    price INTEGER NOT NULL CHECK(price > 0),
    is_demo INTEGER NOT NULL DEFAULT 0 CHECK(is_demo IN (0,1))
  );
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY);
`);
// 第一次啟動時建立一筆有來源的真實觀察；之後不重複新增。
db.exec('BEGIN');
try {
  const initialized = db.prepare("SELECT key FROM settings WHERE key = 'seeded'").get();
  if (!initialized) {
    db.prepare('INSERT INTO prices (date,name,price,is_demo) VALUES (?,?,?,0)')
      .run('2026-12-28','臺中經典排骨便當',100);
    db.prepare("INSERT INTO settings (key) VALUES ('seeded')").run();
  }
  db.exec('COMMIT');
} catch (err) {
  db.exec('ROLLBACK');
  throw err;
}
module.exports = db;
