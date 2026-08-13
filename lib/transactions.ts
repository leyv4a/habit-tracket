import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { FinCategory, Transaction, TransactionInput } from "./finance-types";
import { nowDate, nowTime } from "./finance-format";

function rowToTx(row: any): Transaction {
  return {
    id: row.id,
    kind: row.kind,
    amount: row.amount,
    description: row.description,
    categoryId: row.category_id,
    date: row.date,
    time: row.time,
    accountId: row.account_id,
    toAccountId: row.to_account_id,
    paymentMethod: row.payment_method,
    note: row.note,
    createdAt: row.created_at,
  };
}

function rowToCategory(row: any): FinCategory {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    icon: row.icon,
    color: row.color,
    isDefault: !!row.is_default,
  };
}

export async function listCategories(kind?: "income" | "expense"): Promise<FinCategory[]> {
  await ensureMigrated();
  const res = kind
    ? await db.execute({
        sql: `SELECT * FROM fin_categories WHERE kind = ? ORDER BY name ASC`,
        args: [kind],
      })
    : await db.execute(`SELECT * FROM fin_categories ORDER BY kind ASC, name ASC`);
  return res.rows.map(rowToCategory);
}

/** Records a transaction and updates the balance of whichever account(s)
 * it touches, in a single write batch. */
export async function createTransaction(input: TransactionInput): Promise<Transaction> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  const date = input.date ?? nowDate();
  const time = input.time ?? nowTime();

  await db.execute({
    sql: `INSERT INTO fin_transactions
            (id, kind, amount, description, category_id, date, time, account_id, to_account_id, payment_method, note, created_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    args: [
      id,
      input.kind,
      input.amount,
      input.description ?? "",
      input.kind === "transfer" ? null : input.categoryId ?? null,
      date,
      time,
      input.accountId,
      input.kind === "transfer" ? input.toAccountId ?? null : null,
      input.paymentMethod ?? "",
      input.note ?? "",
      ts,
    ],
  });

  if (input.kind === "income") {
    await db.execute({
      sql: `UPDATE fin_accounts SET balance = balance + ?, updated_at=? WHERE id=?`,
      args: [input.amount, ts, input.accountId],
    });
  } else if (input.kind === "expense") {
    await db.execute({
      sql: `UPDATE fin_accounts SET balance = balance - ?, updated_at=? WHERE id=?`,
      args: [input.amount, ts, input.accountId],
    });
  } else if (input.kind === "transfer" && input.toAccountId) {
    await db.batch(
      [
        {
          sql: `UPDATE fin_accounts SET balance = balance - ?, updated_at=? WHERE id=?`,
          args: [input.amount, ts, input.accountId],
        },
        {
          sql: `UPDATE fin_accounts SET balance = balance + ?, updated_at=? WHERE id=?`,
          args: [input.amount, ts, input.toAccountId],
        },
      ],
      "write"
    );
  }

  const res = await db.execute({ sql: `SELECT * FROM fin_transactions WHERE id=?`, args: [id] });
  return rowToTx(res.rows[0]);
}

export async function deleteTransaction(id: string): Promise<void> {
  // Reverse the balance effect before removing the record.
  const res = await db.execute({ sql: `SELECT * FROM fin_transactions WHERE id=?`, args: [id] });
  if (res.rows.length === 0) return;
  const tx = rowToTx(res.rows[0]);
  const ts = new Date().toISOString();

  if (tx.kind === "income") {
    await db.execute({
      sql: `UPDATE fin_accounts SET balance = balance - ?, updated_at=? WHERE id=?`,
      args: [tx.amount, ts, tx.accountId],
    });
  } else if (tx.kind === "expense") {
    await db.execute({
      sql: `UPDATE fin_accounts SET balance = balance + ?, updated_at=? WHERE id=?`,
      args: [tx.amount, ts, tx.accountId],
    });
  } else if (tx.kind === "transfer" && tx.toAccountId) {
    await db.batch(
      [
        {
          sql: `UPDATE fin_accounts SET balance = balance + ?, updated_at=? WHERE id=?`,
          args: [tx.amount, ts, tx.accountId],
        },
        {
          sql: `UPDATE fin_accounts SET balance = balance - ?, updated_at=? WHERE id=?`,
          args: [tx.amount, ts, tx.toAccountId],
        },
      ],
      "write"
    );
  }

  await db.execute({ sql: `DELETE FROM fin_transactions WHERE id=?`, args: [id] });
}

export async function listRecentTransactions(limit = 30): Promise<Transaction[]> {
  await ensureMigrated();
  const res = await db.execute({
    sql: `SELECT * FROM fin_transactions ORDER BY date DESC, time DESC, created_at DESC LIMIT ?`,
    args: [limit],
  });
  return res.rows.map(rowToTx);
}

/** Income/expense totals for a given "YYYY-MM" month (transfers excluded —
 * they don't change net worth, just move money between accounts). */
export async function monthSummary(
  yearMonth: string
): Promise<{ income: number; expense: number }> {
  await ensureMigrated();
  const res = await db.execute({
    sql: `SELECT kind, COALESCE(SUM(amount),0) as total FROM fin_transactions
          WHERE substr(date,1,7) = ? AND kind IN ('income','expense')
          GROUP BY kind`,
    args: [yearMonth],
  });
  let income = 0;
  let expense = 0;
  for (const row of res.rows as any[]) {
    if (row.kind === "income") income = row.total;
    else if (row.kind === "expense") expense = row.total;
  }
  return { income, expense };
}
