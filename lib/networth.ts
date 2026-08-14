import { totalBalance } from "./accounts";
import { listSavingsGoals } from "./savings";
import { listDebts } from "./debts";
import { listCreditCards } from "./credit-cards";
import { NetWorthSnapshot } from "./finance-types";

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
