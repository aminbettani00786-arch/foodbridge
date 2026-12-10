import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '..', '..', 'data');
const dbPath = path.join(dataDir, 'surplus-food.db');

fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

/**
 * Verifies that the SQLite database responds to a simple query.
 */
export function checkDatabaseHealth() {
  const row = db.prepare('SELECT 1 AS ok').get();
  return row?.ok === 1;
}

export default db;
