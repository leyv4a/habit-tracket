import { createClient, type Client } from "@libsql/client";

// Turso/libSQL: same SQL as SQLite, but the database lives on a remote
// persistent server instead of a local file. This is what makes it
// work on Vercel — serverless functions have no persistent disk, but
// they can always make an HTTP request.
//
// Setup:
//   1. turso db create habito
//   2. turso db show habito --url          -> TURSO_DATABASE_URL
//   3. turso auth token                      -> TURSO_AUTH_TOKEN
//   4. Set both as env vars locally (.env) and in Vercel's project settings.

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  throw new Error(
    "Falta TURSO_DATABASE_URL. Crea una base con `turso db create` y configura " +
      "TURSO_DATABASE_URL y TURSO_AUTH_TOKEN como variables de entorno."
  );
}

declare global {
  // eslint-disable-next-line no-var
  var __habitoDb: Client | undefined;
  // eslint-disable-next-line no-var
  var __habitoMigrated: Promise<void> | undefined;
}

export const db: Client = globalThis.__habitoDb ?? createClient({ url, authToken });
if (process.env.NODE_ENV !== "production") globalThis.__habitoDb = db;

async function runMigration() {
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS habits (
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
      )`,
      `CREATE TABLE IF NOT EXISTS habit_checks (
        id          TEXT PRIMARY KEY,
        habit_id    TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        date        TEXT NOT NULL,
        status      TEXT NOT NULL CHECK (status IN ('done','partial')),
        created_at  TEXT NOT NULL,
        UNIQUE(habit_id, date)
      )`,
      `CREATE INDEX IF NOT EXISTS idx_checks_habit_date ON habit_checks(habit_id, date)`,
      `CREATE INDEX IF NOT EXISTS idx_habits_active ON habits(active)`,
    ],
    "write"
  );

  // Additive migration: `reminders` stores up to 3 "HH:MM" times as a
  // JSON array. Applied only if an older database doesn't have it yet.
  const info = await db.execute(`PRAGMA table_info(habits)`);
  const hasReminders = info.rows.some((r: any) => r.name === "reminders");
  if (!hasReminders) {
    await db.execute(`ALTER TABLE habits ADD COLUMN reminders TEXT NOT NULL DEFAULT '[]'`);
  }
}

/** Runs once per warm process; every data-layer call awaits this first. */
export function ensureMigrated(): Promise<void> {
  if (!globalThis.__habitoMigrated) globalThis.__habitoMigrated = runMigration();
  return globalThis.__habitoMigrated;
}
