import { db, ensureMigrated } from "./db";

export interface CalendarDay {
  date: string;
  income: number;
  expense: number;
  balance: number;
  hasJornada: boolean;
}

export async function getCalendarMonth(monthKey: string): Promise<Record<string, CalendarDay>> {
  await ensureMigrated();

  const [txRes, sessionRes] = await Promise.all([
    db.execute({
      sql: `SELECT date, kind, COALESCE(SUM(amount),0) as total FROM fin_transactions
            WHERE substr(date,1,7) = ? AND kind IN ('income','expense')
            GROUP BY date, kind`,
      args: [monthKey],
    }),
    db.execute({
      sql: `SELECT DISTINCT date FROM fin_work_sessions WHERE substr(date,1,7) = ?`,
      args: [monthKey],
    }),
  ]);

  const days: Record<string, CalendarDay> = {};
  function ensure(date: string): CalendarDay {
    if (!days[date]) days[date] = { date, income: 0, expense: 0, balance: 0, hasJornada: false };
    return days[date];
  }

  for (const row of txRes.rows as any[]) {
    const d = ensure(row.date);
    if (row.kind === "income") d.income = row.total;
    else d.expense = row.total;
    d.balance = d.income - d.expense;
  }
  for (const row of sessionRes.rows as any[]) {
    ensure(row.date).hasJornada = true;
  }

  return days;
}
