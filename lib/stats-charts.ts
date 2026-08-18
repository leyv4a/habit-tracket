import { db, ensureMigrated } from "./db";
import { MonthPoint } from "./finance-types";

const MONTH_LABELS = [
  "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic",
];

function lastMonthKeys(count: number): { key: string; label: string }[] {
  const out: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({ key, label: MONTH_LABELS[d.getMonth()] });
  }
  return out;
}

export async function monthlyIncomeExpense(
  months = 6
): Promise<{ month: string; income: number; expense: number }[]> {
  await ensureMigrated();
  const keys = lastMonthKeys(months);
  const res = await db.execute(
    `SELECT substr(date,1,7) as month, kind, COALESCE(SUM(amount),0) as total
     FROM fin_transactions WHERE kind IN ('income','expense') GROUP BY month, kind`
  );
  const map: Record<string, { income: number; expense: number }> = {};
  for (const row of res.rows as any[]) {
    map[row.month] ??= { income: 0, expense: 0 };
    if (row.kind === "income") map[row.month].income = row.total;
    else map[row.month].expense = row.total;
  }
  return keys.map(({ key, label }) => ({
    month: label,
    income: map[key]?.income ?? 0,
    expense: map[key]?.expense ?? 0,
  }));
}

export async function expenseByCategoryThisMonth(): Promise<
  { name: string; amount: number; color: string }[]
> {
  await ensureMigrated();
  const month = new Date().toISOString().slice(0, 7);
  const res = await db.execute({
    sql: `SELECT c.name as name, c.color as color, SUM(t.amount) as total
          FROM fin_transactions t
          JOIN fin_categories c ON c.id = t.category_id
          WHERE t.kind='expense' AND substr(t.date,1,7) = ?
          GROUP BY t.category_id
          ORDER BY total DESC`,
    args: [month],
  });
  return (res.rows as any[]).map((r) => ({ name: r.name, amount: r.total, color: r.color }));
}

export async function gasolinaMonthly(months = 6): Promise<MonthPoint[]> {
  await ensureMigrated();
  const keys = lastMonthKeys(months);
  const res = await db.execute(
    `SELECT substr(s.date,1,7) as month, COALESCE(SUM(e.amount),0) as total
     FROM fin_work_expenses e JOIN fin_work_sessions s ON s.id = e.session_id
     WHERE e.category = 'gasolina' GROUP BY month`
  );
  const map: Record<string, number> = {};
  for (const row of res.rows as any[]) map[row.month] = row.total;
  return keys.map(({ key, label }) => ({ month: key, label, value: map[key] ?? 0 }));
}
