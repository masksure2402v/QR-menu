import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'db', 'database.sqlite');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
    initTables();
  }
});

function initTables() {
  db.serialize(() => {
    // 1. Create Restaurants Table
    db.run(`
      CREATE TABLE IF NOT EXISTS restaurants (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        tagline TEXT,
        logo TEXT,
        themeColor TEXT DEFAULT '#d4af37',
        address TEXT,
        phone TEXT,
        email TEXT,
        currency TEXT DEFAULT 'USD',
        createdAt TEXT NOT NULL
      )
    `);

    // 2. Create Orders Table with restaurantId
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        orderNumber TEXT NOT NULL,
        grandTotal REAL NOT NULL,
        timestamp TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'received',
        placedAt TEXT NOT NULL,
        servedAt TEXT,
        restaurantId TEXT NOT NULL DEFAULT 'gusto-doro',
        FOREIGN KEY (restaurantId) REFERENCES restaurants (id) ON DELETE CASCADE
      )
    `);

    // Try to alter orders table in case it was created previously without restaurantId
    db.run("ALTER TABLE orders ADD COLUMN restaurantId TEXT NOT NULL DEFAULT 'gusto-doro'", (err) => {
      // Safely ignore error if column already exists
    });

    // 3. Create Order Items Table
    db.run(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId TEXT NOT NULL,
        name TEXT NOT NULL,
        image TEXT,
        unitPrice REAL NOT NULL,
        quantity INTEGER NOT NULL,
        preference TEXT,
        excludedContents TEXT, -- JSON array of strings
        selectedExtras TEXT,   -- JSON array of objects
        specialNotes TEXT,
        FOREIGN KEY (orderId) REFERENCES orders (id) ON DELETE CASCADE
      )
    `);

    // 4. Seed Default Restaurant Profile (Gusto d'Oro)
    db.get("SELECT COUNT(*) as count FROM restaurants", (err, row) => {
      if (row && row.count === 0) {
        db.run(`
          INSERT INTO restaurants (id, name, tagline, themeColor, address, phone, email, currency, createdAt)
          VALUES (
            'gusto-doro',
            'Gusto d''Oro',
            'Fine Italian Dining & Artisanal Cocktails',
            '#d4af37',
            '123 Luxury Way, Beverly Hills, CA',
            '+1 (555) 019-2831',
            'concierge@gustodoro.com',
            'USD',
            ?
          )
        `, [new Date().toISOString()]);
        console.log('Seeded default restaurant profile: gusto-doro');
      }
    });
  });
}

// Wrapper to query as Promise
export function dbQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

export function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export default db;
