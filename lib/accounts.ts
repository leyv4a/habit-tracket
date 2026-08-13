import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { Account, AccountType } from "./finance-types";

function rowToAccount(row: any): Account {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    balance: row.balance,
    currency: row.currency,
    color: row.color,
    icon: row.icon,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listAccounts(): Promise<Account[]> {
  await ensureMigrated();
  const res = await db.execute(`SELECT * FROM fin_accounts ORDER BY created_at ASC`);
  return res.rows.map(rowToAccount);
}

export async function totalBalance(): Promise<number> {
  const accounts = await listAccounts();
  return accounts.reduce((sum, a) => sum + a.balance, 0);
}

export async function createAccount(input: {
  name: string;
  type: AccountType;
  balance: number;
  currency?: string;
  color: string;
  icon: string;
}): Promise<Account> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO fin_accounts (id, name, type, balance, currency, color, icon, created_at, updated_at)
          VALUES (?,?,?,?,?,?,?,?,?)`,
    args: [
      id,
      input.name,
      input.type,
      input.balance,
      input.currency ?? "MXN",
      input.color,
      input.icon,
      ts,
      ts,
    ],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_accounts WHERE id=?`, args: [id] });
  return rowToAccount(res.rows[0]);
}

export async function updateAccount(
  id: string,
  input: { name: string; type: AccountType; color: string; icon: string }
): Promise<void> {
  await db.execute({
    sql: `UPDATE fin_accounts SET name=?, type=?, color=?, icon=?, updated_at=? WHERE id=?`,
    args: [input.name, input.type, input.color, input.icon, new Date().toISOString(), id],
  });
}

export async function deleteAccount(id: string): Promise<void> {
  await db.execute({ sql: `DELETE FROM fin_accounts WHERE id=?`, args: [id] });
}

export async function adjustBalance(accountId: string, delta: number): Promise<void> {
  await db.execute({
    sql: `UPDATE fin_accounts SET balance = balance + ?, updated_at=? WHERE id=?`,
    args: [delta, new Date().toISOString(), accountId],
  });
}
