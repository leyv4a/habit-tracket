import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { Subscription } from "./finance-types";

function rowToSub(row: any): Subscription {
  return {
    id: row.id,
    name: row.name,
    amount: row.amount,
    billingDay: row.billing_day,
    categoryId: row.category_id,
    active: !!row.active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listSubscriptions(): Promise<Subscription[]> {
  await ensureMigrated();
  const res = await db.execute(`SELECT * FROM fin_subscriptions ORDER BY active DESC, created_at ASC`);
  return res.rows.map(rowToSub);
}

export async function createSubscription(input: {
  name: string;
  amount: number;
  billingDay: number;
  categoryId?: string | null;
}): Promise<Subscription> {
  await ensureMigrated();
  const id = uuid();
  const ts = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO fin_subscriptions (id, name, amount, billing_day, category_id, active, created_at, updated_at)
          VALUES (?,?,?,?,?,1,?,?)`,
    args: [id, input.name, input.amount, input.billingDay, input.categoryId ?? null, ts, ts],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_subscriptions WHERE id=?`, args: [id] });
  return rowToSub(res.rows[0]);
}

export async function toggleSubscriptionActive(id: string, active: boolean): Promise<void> {
  await db.execute({
    sql: `UPDATE fin_subscriptions SET active=?, updated_at=? WHERE id=?`,
    args: [active ? 1 : 0, new Date().toISOString(), id],
  });
}

export async function deleteSubscription(id: string): Promise<void> {
  await db.execute({ sql: `DELETE FROM fin_subscriptions WHERE id=?`, args: [id] });
}

export function monthlySubscriptionsCost(subs: Subscription[]): number {
  return subs.filter((s) => s.active).reduce((sum, s) => sum + s.amount, 0);
}
