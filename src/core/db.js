import * as SQLite from "expo-sqlite";

let _db = null;

export function getDatabase() {
  if (!_db) _db = SQLite.openDatabaseSync("employee_management.db");
  return _db;
}

let _initPromise = null;
export async function initDatabase() {
  if (_initPromise) return _initPromise;

  _initPromise = (async () => {
    const db = getDatabase();
    await db.execAsync(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        position TEXT,
        salary_per_day REAL DEFAULT 0,
        join_date TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        check_in_time TEXT,
        status TEXT DEFAULT 'present',
        FOREIGN KEY (employee_id) REFERENCES employees(id)
      );
      CREATE TABLE IF NOT EXISTS configs (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);

    // Ensure we have a default check-in code
    const checkCode = await db.getFirstAsync("SELECT value FROM configs WHERE key = 'daily_code'");
    if (!checkCode) {
      await db.runAsync("INSERT INTO configs (key, value) VALUES ('daily_code', '1234')");
    }

    const codeDate = await db.getFirstAsync("SELECT value FROM configs WHERE key = 'daily_code_date'");
    if (!codeDate) {
      await db.runAsync(
        "INSERT INTO configs (key, value) VALUES ('daily_code_date', ?)",
        [getTodayDateString()]
      );
    }
  })();
  return _initPromise;
}

export function getTodayDateString() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const localDate = new Date(now.getTime() - offset * 60 * 1000);
  return localDate.toISOString().slice(0, 10);
}

export async function ensureDailyCode() {
  const db = getDatabase();
  const today = getTodayDateString();
  const dateRow = await db.getFirstAsync("SELECT value FROM configs WHERE key = 'daily_code_date'");

  // Rotate code automatically when a new day starts.
  if (!dateRow || dateRow.value !== today) {
    const randomCode = Math.floor(1000 + Math.random() * 9000).toString();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        "INSERT OR REPLACE INTO configs (key, value) VALUES ('daily_code', ?)",
        [randomCode]
      );
      await db.runAsync(
        "INSERT OR REPLACE INTO configs (key, value) VALUES ('daily_code_date', ?)",
        [today]
      );
    });
    return { code: randomCode, date: today, rotated: true };
  }

  const codeRow = await db.getFirstAsync("SELECT value FROM configs WHERE key = 'daily_code'");
  return { code: codeRow?.value || "1234", date: today, rotated: false };
}

export async function seedInitialData() {
  const db = getDatabase();
  const countRow = await db.getFirstAsync("SELECT COUNT(*) as c FROM employees");
  if (countRow && countRow.c > 0) return;

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "INSERT INTO employees (name, phone, position, salary_per_day) VALUES (?, ?, ?, ?)",
      ["Nguyễn Văn A", "0901234567", "Nhân viên kho", 300000]
    );
    await db.runAsync(
      "INSERT INTO employees (name, phone, position, salary_per_day) VALUES (?, ?, ?, ?)",
      ["Trần Thị B", "0907654321", "Nhân viên bán hàng", 350000]
    );
  });
}
