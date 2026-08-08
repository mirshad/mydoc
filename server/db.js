import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dataDir = path.join(__dirname, '..', 'data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const dbPath = process.env.SQLITE_PATH || path.join(dataDir, 'mydoc.sqlite')
const db = new Database(dbPath)

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      client_id TEXT NOT NULL UNIQUE,
      client_secret TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      bottle_code TEXT,
      manufacturer TEXT,
      potency TEXT,
      stock_size TEXT,
      used_for TEXT,
      otherInfo TEXT,
      is_in_stock INTEGER NOT NULL DEFAULT 1,
      is_available INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      address TEXT,
      age INTEGER,
      gender TEXT,
      contact_number TEXT,
      details TEXT,
      is_first_visit TEXT DEFAULT 'Y',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS patient_history (
      ph_id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      date_of_visit TEXT NOT NULL,
      ailment_details TEXT,
      patient_response TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS visit_medicines (
      ph_id INTEGER NOT NULL,
      medicine_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (ph_id, medicine_id),
      FOREIGN KEY (ph_id) REFERENCES patient_history(ph_id) ON DELETE CASCADE,
      FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
    );
  `)
}

function seedIfEmpty() {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count
  if (userCount === 0) {
    const username = process.env.SEED_USERNAME || 'admin@mydoc.local'
    const password = process.env.SEED_PASSWORD || 'admin123'
    const clientId = crypto.randomUUID()
    const clientSecret = crypto.randomBytes(24).toString('hex')
    const passwordHash = bcrypt.hashSync(password, 10)

    db.prepare(
      `INSERT INTO users (username, password_hash, client_id, client_secret)
       VALUES (?, ?, ?, ?)`
    ).run(username, passwordHash, clientId, clientSecret)

    console.log(`Seeded default user: ${username} / ${password}`)
  }

  const medicineCount = db.prepare('SELECT COUNT(*) AS count FROM medicines').get().count
  if (medicineCount === 0) {
    const insertMedicine = db.prepare(`
      INSERT INTO medicines
        (name, bottle_code, manufacturer, potency, stock_size, used_for, is_in_stock, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const medicines = [
      ['Arnica Montana', 'A1', 'SBL', '200', '30 ml', 'Bruises and trauma', 1, 1],
      ['Nux Vomica', 'N12', 'SBL', '30', '30 ml', 'Digestive issues', 1, 1],
      ['Belladonna', 'B5', 'SBL', '200', '30 ml', 'Fever and inflammation', 0, 1],
    ]

    const seedMedicines = db.transaction((rows) => {
      for (const row of rows) insertMedicine.run(...row)
    })
    seedMedicines(medicines)
  }

  const patientCount = db.prepare('SELECT COUNT(*) AS count FROM patients').get().count
  if (patientCount === 0) {
    const result = db
      .prepare(
        `INSERT INTO patients
          (name, address, age, gender, contact_number, details, is_first_visit)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        'Sample Patient',
        '123 Clinic Road',
        35,
        'Female',
        '9876543210',
        'Initial consultation notes',
        'Y'
      )

    const history = db
      .prepare(
        `INSERT INTO patient_history
          (patient_id, date_of_visit, ailment_details, patient_response)
         VALUES (?, ?, ?, ?)`
      )
      .run(
        result.lastInsertRowid,
        new Date().toISOString().substr(0, 10),
        'Mild headache and fatigue',
        'Feeling better after rest'
      )

    const firstMedicine = db.prepare('SELECT id FROM medicines ORDER BY id LIMIT 1').get()
    if (firstMedicine) {
      db.prepare(
        `INSERT OR IGNORE INTO visit_medicines (ph_id, medicine_id) VALUES (?, ?)`
      ).run(history.lastInsertRowid, firstMedicine.id)
    }
  }
}

initSchema()
seedIfEmpty()

export function toBool(value) {
  return Boolean(value)
}

export function fromBool(value) {
  if (value === true || value === 1 || value === '1' || value === 'true' || value === 'Y') {
    return 1
  }
  return 0
}

export function mapMedicine(row) {
  if (!row) return null
  return {
    ...row,
    is_in_stock: toBool(row.is_in_stock),
    is_available: toBool(row.is_available),
  }
}

export function mapPatient(row) {
  if (!row) return null
  return { ...row }
}

export default db
