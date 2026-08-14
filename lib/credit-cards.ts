import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { CreditCard } from "./finance-types";

function rowToCard(row: any): CreditCard {
  return {
    id: row.id,
    name: row.name,
    limitAmount: row.limit_amount,
    balance: row.balance,
    cutDay: row.cut_day,
    paymentDay: row.payment_day,
    minPayment: row.min_payment,
    noInterestPayment: row.no_interest_payment,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listCreditCards(): Promise<CreditCard[]> {
  await ensureMigrated();
  const res = await db.execute(`SELECT * FROM fin_credit_cards ORDER BY created_at ASC`);
  return res.rows.map(rowToCard);
}

export async function createCreditCard(input: {
  name: string;
  limitAmount: number;
  balance?: number;
  cutDay?: number | null;
  paymentDay?: number | null;
  minPayment?: number | null;
  noInterestPayment?: number | null;
}): Promise<CreditCard> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO fin_credit_cards
            (id, name, limit_amount, balance, cut_day, payment_day, min_payment, no_interest_payment, created_at, updated_at)
          VALUES (?,?,?,?,?,?,?,?,?,?)`,
    args: [
      id,
      input.name,
      input.limitAmount,
      input.balance ?? 0,
      input.cutDay ?? null,
      input.paymentDay ?? null,
      input.minPayment ?? null,
      input.noInterestPayment ?? null,
      ts,
      ts,
    ],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_credit_cards WHERE id=?`, args: [id] });
  return rowToCard(res.rows[0]);
}

export async function registerCardPayment(id: string, amount: number): Promise<void> {
  await db.execute({
    sql: `UPDATE fin_credit_cards SET balance = MAX(0, balance - ?), updated_at=? WHERE id=?`,
    args: [amount, new Date().toISOString(), id],
  });
}

export async function deleteCreditCard(id: string): Promise<void> {
  await db.execute({ sql: `DELETE FROM fin_credit_cards WHERE id=?`, args: [id] });
}

/** Days until the next payment_day (1-31), treating it as recurring
 * monthly. Null when the card has no payment day set. */
export function daysUntilPayment(paymentDay: number | null): number | null {
  if (!paymentDay) return null;
  const now = new Date();
  let next = new Date(now.getFullYear(), now.getMonth(), paymentDay);
  if (next.getTime() < now.setHours(0, 0, 0, 0)) {
    next = new Date(now.getFullYear(), now.getMonth() + 1, paymentDay);
  }
  return Math.round((next.getTime() - new Date().setHours(0, 0, 0, 0)) / 86_400_000);
}
