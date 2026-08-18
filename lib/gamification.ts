import { db, ensureMigrated } from "./db";
import { listSessionHistory } from "./work-sessions";
import { listSavingsGoals } from "./savings";
import { listDebts } from "./debts";
import { listBudgets, spentForBudget } from "./budgets";
import { Achievement, XpSummary } from "./finance-types";

const XP_PER_TRANSACTION = 5;
const XP_PER_SESSION = 25;
const XP_PER_ACHIEVEMENT = 50;
const XP_PER_LEVEL = 150;

const LEVEL_TITLES = [
  "Principiante",
  "Constante",
  "Disciplinado",
  "Estratega",
  "Experto financiero",
  "Maestro del dinero",
];

function levelTitle(level: number): string {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
}

async function transactionCount(): Promise<number> {
  await ensureMigrated();
  const res = await db.execute(`SELECT COUNT(*) as c FROM fin_transactions`);
  return (res.rows[0] as any).c as number;
}

async function distinctExpenseDaysCount(): Promise<number> {
  await ensureMigrated();
  const res = await db.execute(
    `SELECT COUNT(DISTINCT date) as c FROM fin_transactions WHERE kind='expense'`
  );
  return (res.rows[0] as any).c as number;
}

export async function getAchievements(): Promise<Achievement[]> {
  const [txCount, finishedSessions, goals, debts, budgets, expenseDays] = await Promise.all([
    transactionCount(),
    listSessionHistory(500),
    listSavingsGoals(),
    listDebts(),
    listBudgets(),
    distinctExpenseDaysCount(),
  ]);

  const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0);
  const goalReached = goals.some((g) => g.currentAmount >= g.targetAmount && g.targetAmount > 0);
  const debtPaidOff = debts.some((d) => d.originalAmount > 0 && d.currentBalance <= 0);

  let withinBudget = false;
  if (budgets.length > 0) {
    const spentList = await Promise.all(budgets.map((b) => spentForBudget(b)));
    withinBudget = budgets.every((b, i) => spentList[i] <= b.amount);
  }

  const items: Achievement[] = [
    {
      id: "first_transaction",
      name: "Primer registro financiero",
      description: "Registra tu primer ingreso o gasto",
      unlocked: txCount >= 1,
    },
    {
      id: "first_session",
      name: "Primera jornada",
      description: "Completa tu primera jornada de trabajo",
      unlocked: finishedSessions.length >= 1,
    },
    {
      id: "first_goal",
      name: "Primera meta alcanzada",
      description: "Llega al 100% de una meta de ahorro",
      unlocked: goalReached,
    },
    {
      id: "budget_month",
      name: "Primer mes dentro del presupuesto",
      description: "Mantente dentro de todos tus presupuestos activos",
      unlocked: withinBudget,
    },
    {
      id: "saved_10k",
      name: "$10,000 ahorrados",
      description: "Junta $10,000 entre tus metas de ahorro",
      unlocked: totalSaved >= 10000,
      progressLabel: `${Math.min(100, Math.round((totalSaved / 10000) * 100))}%`,
    },
    {
      id: "saved_50k",
      name: "$50,000 ahorrados",
      description: "Junta $50,000 entre tus metas de ahorro",
      unlocked: totalSaved >= 50000,
      progressLabel: `${Math.min(100, Math.round((totalSaved / 50000) * 100))}%`,
    },
    {
      id: "debt_paid",
      name: "Primera deuda liquidada",
      description: "Termina de pagar una deuda por completo",
      unlocked: debtPaidOff,
    },
    {
      id: "30_days_tracking",
      name: "30 días registrando gastos",
      description: "Registra gastos en 30 días distintos",
      unlocked: expenseDays >= 30,
      progressLabel: `${Math.min(30, expenseDays)}/30`,
    },
  ];

  return items;
}

export async function getXpSummary(): Promise<XpSummary> {
  const [txCount, finishedSessions, achievements] = await Promise.all([
    transactionCount(),
    listSessionHistory(500),
    getAchievements(),
  ]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const xp =
    txCount * XP_PER_TRANSACTION +
    finishedSessions.length * XP_PER_SESSION +
    unlockedCount * XP_PER_ACHIEVEMENT;

  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpIntoLevel = xp % XP_PER_LEVEL;

  return {
    xp,
    level,
    xpIntoLevel,
    xpForNextLevel: XP_PER_LEVEL,
    title: levelTitle(level),
  };
}
