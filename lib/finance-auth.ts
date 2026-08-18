import crypto from "crypto";
import { cookies } from "next/headers";
import { db, ensureMigrated } from "./db";
import {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from "./finance-categories";

const COOKIE_NAME = "fin_session";
const DEFAULT_PIN = "2511"; // initial PIN per spec — only used to seed the hash once

function hashPin(pin: string, salt: string): string {
  return crypto.scryptSync(pin, salt, 32).toString("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Seeds fin_settings (PIN hash) and the default categories, once. */
export async function ensureFinanceSeeded() {
  await ensureMigrated();

  const settings = await db.execute(`SELECT id FROM fin_settings WHERE id = 1`);
  if (settings.rows.length === 0) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = hashPin(DEFAULT_PIN, salt);
    await db.execute({
      sql: `INSERT INTO fin_settings (id, pin_hash, pin_salt, session_timeout_minutes) VALUES (1, ?, ?, 15) ON CONFLICT(id) DO NOTHING`,
      args: [hash, salt],
    });
  }

  const cats = await db.execute(`SELECT id FROM fin_categories LIMIT 1`);
  if (cats.rows.length === 0) {
    const all = [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES];
    const ts = new Date().toISOString();
    await db.batch(
      all.map((c) => ({
        sql: `INSERT INTO fin_categories (id, name, kind, icon, color, is_default, created_at) VALUES (?,?,?,?,?,1,?)`,
        args: [crypto.randomUUID(), c.name, c.kind, c.icon, c.color, ts],
      })),
      "write"
    );
  }
}

export async function verifyPin(pin: string): Promise<boolean> {
  await ensureFinanceSeeded();
  const res = await db.execute(`SELECT pin_hash, pin_salt FROM fin_settings WHERE id = 1`);
  const row = res.rows[0] as any;
  const attempt = hashPin(pin, row.pin_salt as string);
  return safeEqual(attempt, row.pin_hash as string);
}

export async function changePin(newPin: string): Promise<void> {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPin(newPin, salt);
  await db.execute({
    sql: `UPDATE fin_settings SET pin_hash = ?, pin_salt = ? WHERE id = 1`,
    args: [hash, salt],
  });
}

async function sessionTimeoutMinutes(): Promise<number> {
  await ensureFinanceSeeded();
  const res = await db.execute(`SELECT session_timeout_minutes FROM fin_settings WHERE id = 1`);
  return (res.rows[0] as any).session_timeout_minutes as number;
}

/** Call only from a Server Action or Route Handler (writes a cookie). */
export async function createFinanceSession(): Promise<void> {
  const timeout = await sessionTimeoutMinutes();
  const token = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + timeout * 60_000).toISOString();
  await db.execute({
    sql: `INSERT INTO fin_sessions (token, expires_at) VALUES (?, ?)`,
    args: [token, expiresAt],
  });
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: timeout * 60,
  });
}

/** Read-only — safe to call from a Server Component (e.g. app/finanzas/layout.tsx). */
export async function isFinanceUnlocked(): Promise<boolean> {
  await ensureMigrated();
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return false;
  const res = await db.execute({
    sql: `SELECT expires_at FROM fin_sessions WHERE token = ?`,
    args: [token],
  });
  if (res.rows.length === 0) return false;
  const expiresAt = new Date((res.rows[0] as any).expires_at as string).getTime();
  return expiresAt > Date.now();
}

/** Call only from a Server Action or Route Handler (clears the cookie). */
export async function destroyFinanceSession(): Promise<void> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (token) {
    await db.execute({ sql: `DELETE FROM fin_sessions WHERE token = ?`, args: [token] });
  }
  cookies().delete(COOKIE_NAME);
}
