import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// Embedded SQLite: the whole database lives in a single file on disk,
// no separate DB server/process to run. Fine for a single-user app;
// swap the file path for a persistent volume path in production.

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = path.join(DATA_DIR, "habits.db");

declare global {
  // eslint-disable-next-line no-var
  var __habitoDb: Database.Database | undefined;
}

function createConnection() {
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS habits (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      description   TEXT NOT NULL DEFAULT '',
      category      TEXT NOT NULL,
      color         TEXT NOT NULL,
      icon          TEXT NOT NULL,
      priority      TEXT NOT NULL DEFAULT 'media',
      weekly_goal   INTEGER NOT NULL DEFAULT 5,
      start_date    TEXT NOT NULL,
      end_date      TEXT,
      active        INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT NOT NULL,
      updated_at    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS habit_checks (
      id          TEXT PRIMARY KEY,
      habit_id    TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      date        TEXT NOT NULL,
      status      TEXT NOT NULL CHECK (status IN ('done','partial')),
      created_at  TEXT NOT NULL,
      UNIQUE(habit_id, date)
    );

    CREATE INDEX IF NOT EXISTS idx_checks_habit_date ON habit_checks(habit_id, date);
    CREATE INDEX IF NOT EXISTS idx_habits_active ON habits(active);
  `);

  // Additive migration: `reminders` stores up to 3 "HH:MM" times as a
  // JSON array. Added after the initial schema, so it's applied only
  // if an older database doesn't have it yet.
  const columns = db.prepare(`PRAGMA table_info(habits)`).all() as { name: string }[];
  if (!columns.some((c) => c.name === "reminders")) {
    db.exec(`ALTER TABLE habits ADD COLUMN reminders TEXT NOT NULL DEFAULT '[]'`);
  }
}

// Reuse the same connection across hot reloads in dev instead of
// opening a new file handle on every module reload.
export const db = globalThis.__habitoDb ?? createConnection();
if (process.env.NODE_ENV !== "production") globalThis.__habitoDb = db;
