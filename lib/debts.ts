import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { Debt } from "./finance-types";

function rowToDebt(row: any): Debt {
  return {
    id: row.id,
    name: row.name,
    creditor: row.creditor,
    originalAmount: row.original_amount,
    currentBalance: row.current_balance,
    interestRate: row.interest_rate,
    monthlyPayment: row.monthly_payment,
    dueDay: row.due_day,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listDebts(): Promise<Debt[]> {
  await ensureMigrated();
  const res = await db.execute(`SELECT * FROM fin_debts ORDER BY created_at ASC`);
  return res.rows.map(rowToDebt);
}

export async function createDebt(input: {
  name: string;
  creditor?: string;
  originalAmount: number;
  currentBalance?: number;
  interestRate?: number | null;
  monthlyPayment?: number | null;
  dueDay?: number | null;
}): Promise<Debt> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO fin_debts
            (id, name, creditor, original_amount, current_balance, interest_rate, monthly_payment, due_day, created_at, updated_at)
          VALUES (?,?,?,?,?,?,?,?,?,?)`,
    args: [
      id,
      input.name,
      input.creditor ?? "",
      input.originalAmount,
      input.currentBalance ?? input.originalAmount,
      input.interestRate ?? null,
      input.monthlyPayment ?? null,
      input.dueDay ?? null,
      ts,
      ts,
    ],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_debts WHERE id=?`, args: [id] });
  return rowToDebt(res.rows[0]);
}

export async function registerPayment(id: string, amount: number): Promise<void> {
  await db.execute({
    sql: `UPDATE fin_debts SET current_balance = MAX(0, current_balance - ?), updated_at=? WHERE id=?`,
    args: [amount, new Date().toISOString(), id],
  });
}

export async function deleteDebt(id: string): Promise<void> {
  await db.execute({ sql: `DELETE FROM fin_debts WHERE id=?`, args: [id] });
}

export function debtProgress(debt: Debt): { pctPaid: number } {
  const paid = debt.originalAmount - debt.currentBalance;
  const pctPaid =
    debt.originalAmount > 0 ? Math.min(100, Math.round((paid / debt.originalAmount) * 100)) : 0;
  return { pctPaid };
}
