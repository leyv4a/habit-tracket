import { db } from "./db";
import { totalBalance } from "./accounts";
import { listSavingsGoals } from "./savings";
import { listDebts } from "./debts";
import { listCreditCards } from "./credit-cards";
import { NetWorthSnapshot, NetWorthPoint } from "./finance-types";
import { nowDate } from "./finance-format";

export async function computeNetWorth(): Promise<NetWorthSnapshot> {
  const [accountsTotal, goals, debts, cards] = await Promise.all([
    totalBalance(),
    listSavingsGoals(),
    listDebts(),
    listCreditCards(),
  ]);

  const savingsTotal = goals.reduce((s, g) => s + g.currentAmount, 0);
  const debtsTotal = debts.reduce((s, d) => s + d.currentBalance, 0);
  const creditCardsTotal = cards.reduce((s, c) => s + c.balance, 0);

  const assets = accountsTotal + savingsTotal;
  const liabilities = debtsTotal + creditCardsTotal;

  return {
    assets,
    liabilities,
    netWorth: assets - liabilities,
    accountsTotal,
    savingsTotal,
    debtsTotal,
    creditCardsTotal,
  };
}

/** Upserts today's snapshot — safe to call on every Patrimonio page view.
 * This is what makes "evolución del patrimonio" real data instead of a
 * fabricated trend: it only has as much history as days actually visited. */
export async function recordNetWorthSnapshot(snapshot: NetWorthSnapshot): Promise<void> {
  const date = nowDate();
  await db.execute({
    sql: `INSERT INTO fin_networth_snapshots (date, net_worth, assets, liabilities, created_at)
          VALUES (?,?,?,?,?)
          ON CONFLICT(date) DO UPDATE SET net_worth=excluded.net_worth, assets=excluded.assets, liabilities=excluded.liabilities`,
    args: [date, snapshot.netWorth, snapshot.assets, snapshot.liabilities, new Date().toISOString()],
  });
}

export async function listNetWorthHistory(limit = 180): Promise<NetWorthPoint[]> {
  const res = await db.execute({
    sql: `SELECT * FROM fin_networth_snapshots ORDER BY date ASC LIMIT ?`,
    args: [limit],
  });
  return res.rows.map((r: any) => ({
    date: r.date,
    netWorth: r.net_worth,
    assets: r.assets,
    liabilities: r.liabilities,
  }));
}
