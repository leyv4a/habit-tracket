import { db, ensureMigrated } from "./db";
import { NotificationPrefs, FinAlert } from "./finance-types";
import { listBudgets, spentForBudget, budgetStatus } from "./budgets";
import { listCreditCards } from "./credit-cards";
import { listSavingsGoals } from "./savings";
import { listDebts } from "./debts";
import { getActiveSession } from "./work-sessions";
import { finCategoryName } from "./fin-categories-crud";
import { daysUntilPayment, savingsProjection } from "./finance-calc";
import { listRecentTransactions } from "./transactions";
import { nowDate } from "./finance-format";

function rowToPrefs(row: any): NotificationPrefs {
  return {
    remindExpense: !!row.remind_expense,
    remindFinishJornada: !!row.remind_finish_jornada,
    remindDailyGoal: !!row.remind_daily_goal,
    remindBudget: !!row.remind_budget,
    remindCardPayment: !!row.remind_card_payment,
    remindSavings: !!row.remind_savings,
    remindDebt: !!row.remind_debt,
  };
}

export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  await ensureMigrated();
  await db.execute(
    `INSERT INTO fin_notification_prefs (id) VALUES (1) ON CONFLICT(id) DO NOTHING`
  );
  const res = await db.execute(`SELECT * FROM fin_notification_prefs WHERE id = 1`);
  return rowToPrefs(res.rows[0]);
}

export async function updateNotificationPrefs(prefs: NotificationPrefs): Promise<void> {
  await ensureMigrated();
  await db.execute({
    sql: `INSERT INTO fin_notification_prefs
            (id, remind_expense, remind_finish_jornada, remind_daily_goal, remind_budget, remind_card_payment, remind_savings, remind_debt)
          VALUES (1,?,?,?,?,?,?,?)
          ON CONFLICT(id) DO UPDATE SET
            remind_expense=excluded.remind_expense,
            remind_finish_jornada=excluded.remind_finish_jornada,
            remind_daily_goal=excluded.remind_daily_goal,
            remind_budget=excluded.remind_budget,
            remind_card_payment=excluded.remind_card_payment,
            remind_savings=excluded.remind_savings,
            remind_debt=excluded.remind_debt`,
    args: [
      prefs.remindExpense ? 1 : 0,
      prefs.remindFinishJornada ? 1 : 0,
      prefs.remindDailyGoal ? 1 : 0,
      prefs.remindBudget ? 1 : 0,
      prefs.remindCardPayment ? 1 : 0,
      prefs.remindSavings ? 1 : 0,
      prefs.remindDebt ? 1 : 0,
    ],
  });
}

/** In-app alert feed — real, current facts about the data, filtered by
 * what the person opted into. NOT push notifications (nothing is sent
 * when the app is closed); see the Notificaciones page for that distinction. */
export async function getAlerts(): Promise<FinAlert[]> {
  const prefs = await getNotificationPrefs();
  const alerts: FinAlert[] = [];

  if (prefs.remindBudget) {
    const budgets = await listBudgets();
    for (const b of budgets) {
      const spent = await spentForBudget(b);
      const pct = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0;
      const status = budgetStatus(pct);
      if (status !== "normal") {
        const name = b.categoryId ? await finCategoryName(b.categoryId) : "tu presupuesto general";
        alerts.push({
          id: `budget-${b.id}`,
          kind: "budget",
          message:
            status === "excedido"
              ? `Superaste el presupuesto de ${name} (${pct}%).`
              : `${name} va en ${pct}% del presupuesto.`,
          severity: status === "excedido" ? "warning" : "info",
        });
      }
    }
  }

  if (prefs.remindCardPayment) {
    const cards = await listCreditCards();
    for (const c of cards) {
      const days = daysUntilPayment(c.paymentDay);
      if (days !== null && days <= 5) {
        alerts.push({
          id: `card-${c.id}`,
          kind: "card_payment",
          message: `${c.name} paga en ${days} ${days === 1 ? "día" : "días"}.`,
          severity: days <= 2 ? "warning" : "info",
        });
      }
    }
  }

  if (prefs.remindDebt) {
    const debts = await listDebts();
    const today = new Date().getDate();
    for (const d of debts) {
      if (d.dueDay && d.currentBalance > 0) {
        const diff = d.dueDay - today;
        if (diff >= 0 && diff <= 5) {
          alerts.push({
            id: `debt-${d.id}`,
            kind: "debt",
            message: `${d.name} vence en ${diff} ${diff === 1 ? "día" : "días"}.`,
            severity: diff <= 2 ? "warning" : "info",
          });
        }
      }
    }
  }

  if (prefs.remindSavings) {
    const goals = await listSavingsGoals();
    for (const g of goals) {
      if (!g.targetDate) continue;
      const { monthsLeft, pct } = savingsProjection(g);
      if (monthsLeft !== null && monthsLeft <= 2 && pct < 100) {
        alerts.push({
          id: `savings-${g.id}`,
          kind: "savings",
          message: `Tu meta "${g.name}" vence pronto y va en ${pct}%.`,
          severity: "info",
        });
      }
    }
  }

  if (prefs.remindFinishJornada) {
    const active = await getActiveSession();
    if (active) {
      const [h, m] = active.startTime.split(":").map(Number);
      const startMinutes = h * 60 + m;
      const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
      let elapsed = nowMinutes - startMinutes;
      if (elapsed < 0) elapsed += 24 * 60;
      if (elapsed >= 10 * 60) {
        alerts.push({
          id: "finish-jornada",
          kind: "finish_jornada",
          message: "Tienes una jornada abierta desde hace más de 10 horas.",
          severity: "warning",
        });
      }
    }
  }

  if (prefs.remindExpense) {
    const recent = await listRecentTransactions(5);
    const today = nowDate();
    const hasToday = recent.some((t) => t.date === today);
    if (!hasToday) {
      alerts.push({
        id: "no-expense-today",
        kind: "expense",
        message: "Todavía no registras movimientos hoy.",
        severity: "info",
      });
    }
  }

  return alerts;
}
