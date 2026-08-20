import { Debt, SavingsGoal } from "./finance-types";

export function debtProgress(debt: Debt): { pctPaid: number } {
  const paid = debt.originalAmount - debt.currentBalance;
  const pctPaid =
    debt.originalAmount > 0 ? Math.min(100, Math.round((paid / debt.originalAmount) * 100)) : 0;
  return { pctPaid };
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

/** Recommended monthly contribution + a simple linear projection, only
 * when there's a target date to project against. */
export function savingsProjection(goal: SavingsGoal): {
  remaining: number;
  pct: number;
  monthsLeft: number | null;
  recommendedMonthly: number | null;
} {
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const pct =
    goal.targetAmount > 0 ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) : 0;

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
