import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// Embedded SQLite: the whole database lives in a single file on disk,
// no separate DB server/process to run.
//
// IMPORTANT — where that file can live depends on the host:
//  - Local dev / a VPS / Docker with a mounted volume: process.cwd()/data
//    works fine and persists normally.
//  - Vercel (and most serverless hosts): the deployment bundle is
//    read-only. Only /tmp is writable, and it's wiped between cold
//    starts / deployments — so data won't survive. This is a platform
//    limitation, not something this code can work around.
//
// Set DATABASE_PATH to point at a real persistent volume (Railway,
// Fly.io, Render, a VPS, etc). Without it, this falls back to
// process.cwd()/data, and further falls back to /tmp only so the app
// doesn't crash — that path is NOT persistent.

function resolveDbPath(): string {
  if (process.env.DATABASE_PATH) return process.env.DATABASE_PATH;

  const preferredDir = path.join(process.cwd(), "data");
  try {
    if (!fs.existsSync(preferredDir)) fs.mkdirSync(preferredDir, { recursive: true });
    fs.accessSync(preferredDir, fs.constants.W_OK);
    return path.join(preferredDir, "habits.db");
  } catch {
    // Read-only filesystem (e.g. Vercel's serverless bundle at /var/task).
    console.warn(
      "[habito] '" +
        preferredDir +
        "' is not writable — falling back to /tmp. " +
        "Data will NOT persist between deployments/cold starts on this host. " +
        "Set DATABASE_PATH to a persistent volume, or deploy somewhere with " +
        "writable disk (Railway, Fly.io, Render, a VPS)."
    );
    const tmpDir = path.join("/tmp", "habito-data");
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
    return path.join(tmpDir, "habits.db");
  }
}

const DB_PATH = resolveDbPath();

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
