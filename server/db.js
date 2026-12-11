import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : process.env.VERCEL
    ? '/tmp/foodbridge.db'
    : path.join(__dirname, 'data', 'surplus-food.db');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Bakery',
  'Fruits and Vegetables',
  'Packaged Food',
  'Dairy',
];

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('donor', 'receiver')),
    phone TEXT,
    area TEXT
  );

  CREATE TABLE IF NOT EXISTS food_listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    donor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (
      category IN (
        'Cooked Meals',
        'Bakery',
        'Fruits and Vegetables',
        'Packaged Food',
        'Dairy'
      )
    ),
    quantity TEXT NOT NULL,
    area TEXT NOT NULL,
    expiry_time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available' CHECK (
      status IN ('available', 'claimed', 'collected')
    ),
    claimed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

/**
 * Verifies that the SQLite database responds to a simple query.
 */
export function checkDatabaseHealth() {
  const row = db.prepare('SELECT 1 AS ok').get();
  return row?.ok === 1;
}

export default db;
