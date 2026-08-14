import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { SavingsGoal } from "./finance-types";

function rowToGoal(row: any): SavingsGoal {
  return {
    id: row.id,
    name: row.name,
    targetAmount: row.target_amount,
    currentAmount: row.current_amount,
    targetDate: row.target_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listSavingsGoals(): Promise<SavingsGoal[]> {
  await ensureMigrated();
  const res = await db.execute(`SELECT * FROM fin_savings_goals ORDER BY created_at ASC`);
  return res.rows.map(rowToGoal);
}

export async function createSavingsGoal(input: {
  name: string;
  targetAmount: number;
  currentAmount?: number;
  targetDate?: string | null;
}): Promise<SavingsGoal> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO fin_savings_goals (id, name, target_amount, current_amount, target_date, created_at, updated_at)
          VALUES (?,?,?,?,?,?,?)`,
    args: [id, input.name, input.targetAmount, input.currentAmount ?? 0, input.targetDate ?? null, ts, ts],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_savings_goals WHERE id=?`, args: [id] });
  return rowToGoal(res.rows[0]);
}

export async function contributeSavings(id: string, amount: number): Promise<void> {
  await db.execute({
    sql: `UPDATE fin_savings_goals SET current_amount = current_amount + ?, updated_at=? WHERE id=?`,
    args: [amount, new Date().toISOString(), id],
  });
}

export async function deleteSavingsGoal(id: string): Promise<void> {
  await db.execute({ sql: `DELETE FROM fin_savings_goals WHERE id=?`, args: [id] });
}

/** Recommended monthly contribution + a simple linear projection, only
 * when there's a target date to project against. */
export function savingsProjection(goal: SavingsGoal): {
  remaining: number;
  pct: number;
  monthsLeft: number | null;
  recommendedMonthly: number | null;
} {
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const pct = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) : 0;

  let monthsLeft: number | null = null;
  if (goal.targetDate) {
    const now = new Date();
    const target = new Date(goal.targetDate + "T00:00:00");
    const months =
      (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
    monthsLeft = Math.max(1, months);
  }

  return {
    remaining,
    pct,
    monthsLeft,
    recommendedMonthly: monthsLeft ? remaining / monthsLeft : null,
  };
}
