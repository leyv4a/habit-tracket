import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import {
  SessionMetrics,
  WorkExpense,
  WorkExpenseCategory,
  WorkSession,
} from "./finance-types";
import { nowDate, nowTime } from "./finance-format";

function rowToSession(row: any): WorkSession {
  return {
    id: row.id,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    vehicle: row.vehicle,
    odometerStart: row.odometer_start,
    odometerEnd: row.odometer_end,
    incomeGoal: row.income_goal,
    cashIncome: row.cash_income,
    cardIncome: row.card_income,
    transferIncome: row.transfer_income,
    otherIncome: row.other_income,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToExpense(row: any): WorkExpense {
  return {
    id: row.id,
    sessionId: row.session_id,
    amount: row.amount,
    category: row.category,
    time: row.time,
    paymentMethod: row.payment_method,
    description: row.description,
    odometer: row.odometer,
    liters: row.liters,
    pricePerLiter: row.price_per_liter,
    gasStation: row.gas_station,
    createdAt: row.created_at,
  };
}

export async function getActiveSession(): Promise<WorkSession | null> {
  await ensureMigrated();
  const res = await db.execute(
    `SELECT * FROM fin_work_sessions WHERE status='active' ORDER BY created_at DESC LIMIT 1`
  );
  return res.rows.length ? rowToSession(res.rows[0]) : null;
}

export async function startSession(input: {
  vehicle?: string;
  odometerStart?: number | null;
  incomeGoal?: number | null;
}): Promise<WorkSession> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO fin_work_sessions
            (id, date, start_time, vehicle, odometer_start, income_goal, status, created_at, updated_at)
          VALUES (?,?,?,?,?,?, 'active', ?,?)`,
    args: [
      id,
      nowDate(),
      nowTime(),
      input.vehicle ?? "",
      input.odometerStart ?? null,
      input.incomeGoal ?? null,
      ts,
      ts,
    ],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_work_sessions WHERE id=?`, args: [id] });
  return rowToSession(res.rows[0]);
}

export async function listSessionExpenses(sessionId: string): Promise<WorkExpense[]> {
  await ensureMigrated();
  const res = await db.execute({
    sql: `SELECT * FROM fin_work_expenses WHERE session_id=? ORDER BY created_at ASC`,
    args: [sessionId],
  });
  return res.rows.map(rowToExpense);
}

export async function addWorkExpense(
  sessionId: string,
  input: {
    amount?: number; // omit for gasolina if liters+pricePerLiter given
    category: WorkExpenseCategory;
    paymentMethod?: string;
    description?: string;
    odometer?: number | null;
    liters?: number | null;
    pricePerLiter?: number | null;
    gasStation?: string | null;
  }
): Promise<WorkExpense> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  const amount =
    input.amount ??
    (input.liters && input.pricePerLiter ? input.liters * input.pricePerLiter : 0);

  await db.execute({
    sql: `INSERT INTO fin_work_expenses
            (id, session_id, amount, category, time, payment_method, description, odometer, liters, price_per_liter, gas_station, created_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    args: [
      id,
      sessionId,
      amount,
      input.category,
      nowTime(),
      input.paymentMethod ?? "",
      input.description ?? "",
      input.odometer ?? null,
      input.liters ?? null,
      input.pricePerLiter ?? null,
      input.gasStation ?? null,
      ts,
    ],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_work_expenses WHERE id=?`, args: [id] });
  return rowToExpense(res.rows[0]);
}

export async function deleteWorkExpense(id: string): Promise<void> {
  await db.execute({ sql: `DELETE FROM fin_work_expenses WHERE id=?`, args: [id] });
}

export async function finishSession(
  sessionId: string,
  input: {
    odometerEnd?: number | null;
    cashIncome: number;
    cardIncome: number;
    transferIncome: number;
    otherIncome: number;
  }
): Promise<WorkSession> {
  await db.execute({
    sql: `UPDATE fin_work_sessions SET
            end_time=?, odometer_end=?, cash_income=?, card_income=?, transfer_income=?, other_income=?,
            status='finished', updated_at=?
          WHERE id=?`,
    args: [
      nowTime(),
      input.odometerEnd ?? null,
      input.cashIncome,
      input.cardIncome,
      input.transferIncome,
      input.otherIncome,
      new Date().toISOString(),
      sessionId,
    ],
  });
  const res = await db.execute({
    sql: `SELECT * FROM fin_work_sessions WHERE id=?`,
    args: [sessionId],
  });
  return rowToSession(res.rows[0]);
}

export async function getSession(id: string): Promise<WorkSession | null> {
  await ensureMigrated();
  const res = await db.execute({ sql: `SELECT * FROM fin_work_sessions WHERE id=?`, args: [id] });
  return res.rows.length ? rowToSession(res.rows[0]) : null;
}

export async function listSessionHistory(limit = 30): Promise<WorkSession[]> {
  await ensureMigrated();
  const res = await db.execute({
    sql: `SELECT * FROM fin_work_sessions WHERE status='finished' ORDER BY date DESC, start_time DESC LIMIT ?`,
    args: [limit],
  });
  return res.rows.map(rowToSession);
}

/** Section 12/16: duration, km, income/expense/profit and the per-hour
 * and per-km breakdowns — only computed when the inputs to do so exist,
 * per the spec's "no inventar datos cuando no existan suficientes registros". */
export function computeSessionMetrics(
  session: WorkSession,
  expenses: WorkExpense[]
): SessionMetrics {
  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);
  const totalIncome =
    session.cashIncome + session.cardIncome + session.transferIncome + session.otherIncome;
  const netProfit = totalIncome - totalExpense;

  let durationMinutes: number | null = null;
  if (session.endTime) {
    const [sh, sm] = session.startTime.split(":").map(Number);
    const [eh, em] = session.endTime.split(":").map(Number);
    let diff = eh * 60 + em - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60; // crossed midnight
    durationMinutes = diff;
  }

  const km =
    session.odometerStart != null && session.odometerEnd != null
      ? Math.max(0, session.odometerEnd - session.odometerStart)
      : null;

  const hours = durationMinutes ? durationMinutes / 60 : null;

  return {
    durationMinutes,
    km,
    totalExpense,
    totalIncome,
    netProfit,
    incomePerHour: hours ? totalIncome / hours : null,
    profitPerHour: hours ? netProfit / hours : null,
    incomePerKm: km ? totalIncome / km : null,
    expensePerKm: km ? totalExpense / km : null,
    profitPerKm: km ? netProfit / km : null,
  };
}
