import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { Budget } from "./finance-types";
import { currentMonthKey } from "./finance-format";

function rowToBudget(row: any): Budget {
  return {
    id: row.id,
    categoryId: row.category_id,
    amount: row.amount,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listBudgets(): Promise<Budget[]> {
  await ensureMigrated();
  const res = await db.execute(`SELECT * FROM fin_budgets ORDER BY created_at ASC`);
  return res.rows.map(rowToBudget);
}

export async function createBudget(input: {
  categoryId: string | null;
  amount: number;
}): Promise<Budget> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO fin_budgets (id, category_id, amount, created_at, updated_at) VALUES (?,?,?,?,?)`,
    args: [id, input.categoryId, input.amount, ts, ts],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_budgets WHERE id=?`, args: [id] });
  return rowToBudget(res.rows[0]);
}

export async function updateBudget(id: string, amount: number): Promise<void> {
  await db.execute({
    sql: `UPDATE fin_budgets SET amount=?, updated_at=? WHERE id=?`,
    args: [amount, new Date().toISOString(), id],
  });
}

export async function deleteBudget(id: string): Promise<void> {
  await db.execute({ sql: `DELETE FROM fin_budgets WHERE id=?`, args: [id] });
}

/** Spent so far this month for a budget's scope (one category, or every
 * expense when the budget is the general monthly one). */
export async function spentForBudget(budget: Budget): Promise<number> {
  await ensureMigrated();
  const month = currentMonthKey();
  const res = budget.categoryId
    ? await db.execute({
        sql: `SELECT COALESCE(SUM(amount),0) as total FROM fin_transactions
              WHERE kind='expense' AND category_id=? AND substr(date,1,7)=?`,
        args: [budget.categoryId, month],
      })
    : await db.execute({
        sql: `SELECT COALESCE(SUM(amount),0) as total FROM fin_transactions
              WHERE kind='expense' AND substr(date,1,7)=?`,
        args: [month],
      });
  return (res.rows[0] as any).total as number;
}

export function budgetStatus(pct: number): "normal" | "cerca" | "excedido" {
  if (pct >= 100) return "excedido";
  if (pct >= 80) return "cerca";
  return "normal";
}
