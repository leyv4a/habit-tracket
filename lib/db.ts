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
  await db.execute("PRAGMA foreign_keys = ON");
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

      // --- Finance module ---
      `CREATE TABLE IF NOT EXISTS fin_accounts (
        id          TEXT PRIMARY KEY,
        name        TEXT NOT NULL,
        type        TEXT NOT NULL,
        balance     REAL NOT NULL DEFAULT 0,
        currency    TEXT NOT NULL DEFAULT 'MXN',
        color       TEXT NOT NULL,
        icon        TEXT NOT NULL,
        created_at  TEXT NOT NULL,
        updated_at  TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_categories (
        id          TEXT PRIMARY KEY,
        name        TEXT NOT NULL,
        kind        TEXT NOT NULL CHECK (kind IN ('income','expense')),
        icon        TEXT NOT NULL,
        color       TEXT NOT NULL,
        is_default  INTEGER NOT NULL DEFAULT 0,
        created_at  TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_transactions (
        id              TEXT PRIMARY KEY,
        kind            TEXT NOT NULL CHECK (kind IN ('income','expense','transfer')),
        amount          REAL NOT NULL,
        description     TEXT NOT NULL DEFAULT '',
        category_id     TEXT REFERENCES fin_categories(id),
        date            TEXT NOT NULL,
        time            TEXT NOT NULL,
        account_id      TEXT NOT NULL REFERENCES fin_accounts(id),
        to_account_id   TEXT REFERENCES fin_accounts(id),
        payment_method  TEXT NOT NULL DEFAULT '',
        note            TEXT NOT NULL DEFAULT '',
        created_at      TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_tx_date ON fin_transactions(date)`,
      `CREATE TABLE IF NOT EXISTS fin_work_sessions (
        id              TEXT PRIMARY KEY,
        date            TEXT NOT NULL,
        start_time      TEXT NOT NULL,
        end_time        TEXT,
        vehicle         TEXT NOT NULL DEFAULT '',
        odometer_start  REAL,
        odometer_end    REAL,
        income_goal     REAL,
        cash_income     REAL NOT NULL DEFAULT 0,
        card_income     REAL NOT NULL DEFAULT 0,
        transfer_income REAL NOT NULL DEFAULT 0,
        other_income    REAL NOT NULL DEFAULT 0,
        status          TEXT NOT NULL DEFAULT 'active',
        created_at      TEXT NOT NULL,
        updated_at      TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_work_expenses (
        id              TEXT PRIMARY KEY,
        session_id      TEXT NOT NULL REFERENCES fin_work_sessions(id) ON DELETE CASCADE,
        amount          REAL NOT NULL,
        category        TEXT NOT NULL,
        time            TEXT NOT NULL,
        payment_method  TEXT NOT NULL DEFAULT '',
        description     TEXT NOT NULL DEFAULT '',
        odometer        REAL,
        liters          REAL,
        price_per_liter REAL,
        gas_station     TEXT,
        created_at      TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_settings (
        id                       INTEGER PRIMARY KEY CHECK (id = 1),
        pin_hash                 TEXT NOT NULL,
        pin_salt                 TEXT NOT NULL,
        session_timeout_minutes  INTEGER NOT NULL DEFAULT 15
      )`,
      `CREATE TABLE IF NOT EXISTS fin_sessions (
        token       TEXT PRIMARY KEY,
        expires_at  TEXT NOT NULL
      )`,

      // --- Finance module, part A: budgets/savings/debts/cards/subscriptions ---
      `CREATE TABLE IF NOT EXISTS fin_budgets (
        id           TEXT PRIMARY KEY,
        category_id  TEXT REFERENCES fin_categories(id),
        amount       REAL NOT NULL,
        created_at   TEXT NOT NULL,
        updated_at   TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_savings_goals (
        id             TEXT PRIMARY KEY,
        name           TEXT NOT NULL,
        target_amount  REAL NOT NULL,
        current_amount REAL NOT NULL DEFAULT 0,
        target_date    TEXT,
        created_at     TEXT NOT NULL,
        updated_at     TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_debts (
        id              TEXT PRIMARY KEY,
        name            TEXT NOT NULL,
        creditor        TEXT NOT NULL DEFAULT '',
        original_amount REAL NOT NULL,
        current_balance REAL NOT NULL,
        interest_rate   REAL,
        monthly_payment REAL,
        due_day         INTEGER,
        created_at      TEXT NOT NULL,
        updated_at      TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_credit_cards (
        id                   TEXT PRIMARY KEY,
        name                 TEXT NOT NULL,
        limit_amount         REAL NOT NULL,
        balance              REAL NOT NULL DEFAULT 0,
        cut_day              INTEGER,
        payment_day          INTEGER,
        min_payment          REAL,
        no_interest_payment  REAL,
        created_at           TEXT NOT NULL,
        updated_at           TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_subscriptions (
        id           TEXT PRIMARY KEY,
        name         TEXT NOT NULL,
        amount       REAL NOT NULL,
        billing_day  INTEGER NOT NULL,
        category_id  TEXT REFERENCES fin_categories(id),
        active       INTEGER NOT NULL DEFAULT 1,
        created_at   TEXT NOT NULL,
        updated_at   TEXT NOT NULL
      )`,

      // --- Finance module, part B: net worth history + notification prefs ---
      `CREATE TABLE IF NOT EXISTS fin_networth_snapshots (
        date         TEXT PRIMARY KEY,
        net_worth    REAL NOT NULL,
        assets       REAL NOT NULL,
        liabilities  REAL NOT NULL,
        created_at   TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS fin_notification_prefs (
        id                     INTEGER PRIMARY KEY CHECK (id = 1),
        remind_expense         INTEGER NOT NULL DEFAULT 1,
        remind_finish_jornada  INTEGER NOT NULL DEFAULT 1,
        remind_daily_goal      INTEGER NOT NULL DEFAULT 1,
        remind_budget          INTEGER NOT NULL DEFAULT 1,
        remind_card_payment    INTEGER NOT NULL DEFAULT 1,
        remind_savings         INTEGER NOT NULL DEFAULT 1,
        remind_debt            INTEGER NOT NULL DEFAULT 1
      )`,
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

/** Runs once per warm process in production. In development, hot-reloading
 * this module doesn't reset `globalThis`, so a schema change would never
 * re-run until a full restart — re-check every call instead (cheap: just
 * idempotent CREATE TABLE IF NOT EXISTS + a couple of lookups). */
export function ensureMigrated(): Promise<void> {
  if (process.env.NODE_ENV !== "production") return runMigration();
  if (!globalThis.__habitoMigrated) globalThis.__habitoMigrated = runMigration();
  return globalThis.__habitoMigrated;
}
