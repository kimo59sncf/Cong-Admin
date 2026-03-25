import { drizzle, type SQLJsDatabase } from "drizzle-orm/sql-js";
import initSqlJs from "sql.js";
import * as fs from "fs";
import * as path from "path";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

const dbPath = process.env.DATABASE_URL.replace("sqlite://", "").replace("file:", "");

let _db: SQLJsDatabase<typeof schema> | null = null;

async function initializeDb(): Promise<SQLJsDatabase<typeof schema>> {
  const SQL = await initSqlJs();
  
  // Ensure directory exists
  const dbDir = path.dirname(dbPath);
  if (dbDir && !fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  let sqlDb;
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    sqlDb = new SQL.Database(fileBuffer);
  } else {
    sqlDb = new SQL.Database();
  }
  
  // Create tables if they don't exist
  sqlDb.run(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT,
      role TEXT NOT NULL DEFAULT 'employee',
      total_leave_days INTEGER NOT NULL DEFAULT 25,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
  `);
  
  // Add password column if it doesn't exist (migration)
  try {
    sqlDb.run(`ALTER TABLE employees ADD COLUMN password TEXT`);
  } catch (e) {
    // Column already exists, ignore
  }
  
  // Create default admin if not exists
  const adminExists = sqlDb.exec(`SELECT id FROM employees WHERE role = 'admin' LIMIT 1`);
  if (adminExists.length === 0 || adminExists[0].values.length === 0) {
    sqlDb.run(`
      INSERT INTO employees (name, email, password, role, total_leave_days)
      VALUES ('Administrateur', 'admin@kineconges.fr', 'admin123', 'admin', 25)
    `);
    console.log("Created default admin user: admin@kineconges.fr / admin123");
  }

  sqlDb.run(`
    CREATE TABLE IF NOT EXISTS leaves (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
      leave_type TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      total_days INTEGER NOT NULL,
      reason TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      admin_comment TEXT,
      proposed_start_date TEXT,
      proposed_end_date TEXT,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
  `);
  
  const drizzleDb = drizzle(sqlDb, { schema });
  
  // Monkey-patch the run method to auto-save
  const originalRun = sqlDb.run.bind(sqlDb);
  (sqlDb as any).run = (...args: Parameters<typeof originalRun>) => {
    const result = originalRun(...args);
    const data = sqlDb.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
    return result;
  };
  
  // Save initial database state
  const data = sqlDb.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
  
  return drizzleDb;
}

// For async initialization
export async function getDb(): Promise<SQLJsDatabase<typeof schema>> {
  if (!_db) {
    _db = await initializeDb();
  }
  return _db;
}

// For synchronous usage - must call initDb first
export function setDb(db: SQLJsDatabase<typeof schema>) {
  _db = db;
}

// Initialize immediately and export promise
export const dbPromise = getDb();

// Export a proxy that works like the db object
// This allows `db.select()` to work after initialization
export const db = new Proxy({} as SQLJsDatabase<typeof schema>, {
  get(target, prop) {
    if (!_db) {
      throw new Error("Database not initialized. Call await dbPromise first or use getDb()");
    }
    return (_db as any)[prop];
  }
});

export * from "./schema";