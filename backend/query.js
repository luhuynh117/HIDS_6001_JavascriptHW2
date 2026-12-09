import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const sql = process.argv.slice(2).join(' ').trim();

if (!sql) {
  console.log('Usage: node backend/query.js "<SQL statement>"');
  process.exit(1);
}

const dbPath = join(import.meta.dirname, 'vitals.db');
const db = new DatabaseSync(dbPath);

try {
  const stmt = db.prepare(sql);
  const rows = stmt.all();

  if (rows.length === 0) {
    console.log('Query returned 0 rows.');
  } else {
    console.table(rows);
  }
} catch (error) {
  console.error('SQL error:', error.message);
  process.exitCode = 1;
} finally {
  db.close();
}