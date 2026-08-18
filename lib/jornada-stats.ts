import { listSessionHistory, listSessionExpenses, computeSessionMetrics } from "./work-sessions";
import { WorkSession, SessionStatsSummary } from "./finance-types";
import { weekKeys } from "./stats";

const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

async function metricsFor(sessions: WorkSession[]) {
  return Promise.all(
    sessions.map(async (s) => ({
      session: s,
      metrics: computeSessionMetrics(s, await listSessionExpenses(s.id)),
    }))
  );
}

function summarize(
  list: { session: WorkSession; metrics: ReturnType<typeof computeSessionMetrics> }[]
): SessionStatsSummary {
  if (list.length === 0) {
    return {
      count: 0,
      totalIncome: 0,
      totalExpense: 0,
      totalProfit: 0,
      totalHours: 0,
      totalKm: 0,
      avgProfitPerHour: null,
      avgProfitPerKm: null,
      bestSession: null,
      worstSession: null,
    };
  }

  const totalIncome = list.reduce((s, x) => s + x.metrics.totalIncome, 0);
  const totalExpense = list.reduce((s, x) => s + x.metrics.totalExpense, 0);
  const totalProfit = totalIncome - totalExpense;
  const totalHours = list.reduce((s, x) => s + (x.metrics.durationMinutes ?? 0) / 60, 0);
  const totalKm = list.reduce((s, x) => s + (x.metrics.km ?? 0), 0);

  const sorted = [...list].sort((a, b) => a.metrics.netProfit - b.metrics.netProfit);
  const worst = sorted[0];
  const best = sorted[sorted.length - 1];

  return {
    count: list.length,
    totalIncome,
    totalExpense,
    totalProfit,
    totalHours,
    totalKm,
    avgProfitPerHour: totalHours > 0 ? totalProfit / totalHours : null,
    avgProfitPerKm: totalKm > 0 ? totalProfit / totalKm : null,
    bestSession: { date: best.session.date, profit: best.metrics.netProfit },
    worstSession: { date: worst.session.date, profit: worst.metrics.netProfit },
  };
}

export async function weeklyJornadaStats(): Promise<SessionStatsSummary> {
  const keys = weekKeys();
  const all = await listSessionHistory(200);
  const inWeek = all.filter((s) => keys.includes(s.date));
  return summarize(await metricsFor(inWeek));
}

export async function monthlyJornadaStats(): Promise<SessionStatsSummary> {
  const month = new Date().toISOString().slice(0, 7);
  const all = await listSessionHistory(500);
  const inMonth = all.filter((s) => s.date.startsWith(month));
  return summarize(await metricsFor(inMonth));
}

/** Plain-language rentability insights, computed straight from the data —
 * never shown unless there's enough history to actually support the claim. */
export async function jornadaInsights(): Promise<string[]> {
  const all = await listSessionHistory(200);
  if (all.length < 5) return [];

  const withMetrics = await metricsFor(all);
  const insights: string[] = [];
  const keys = weekKeys();

  const month = new Date().toISOString().slice(0, 7);
  const thisMonth = withMetrics.filter((x) => x.session.date.startsWith(month));
  if (thisMonth.length >= 3) {
    const hours = thisMonth.reduce((s, x) => s + (x.metrics.durationMinutes ?? 0) / 60, 0);
    const profit = thisMonth.reduce((s, x) => s + x.metrics.netProfit, 0);
    if (hours > 0) {
      insights.push(`Tu promedio de ganancia por hora este mes es ${formatMx(profit / hours)}.`);
    }
  }

  const byWeekday = new Map<number, number[]>();
  for (const x of withMetrics) {
    const day = new Date(x.session.date + "T00:00:00").getDay();
    if (!byWeekday.has(day)) byWeekday.set(day, []);
    byWeekday.get(day)!.push(x.metrics.netProfit);
  }
  if (byWeekday.size >= 3) {
    let bestDay = -1;
    let bestAvg = -Infinity;
    for (const [day, profits] of byWeekday) {
      const avg = profits.reduce((a, b) => a + b, 0) / profits.length;
      if (avg > bestAvg) {
        bestAvg = avg;
        bestDay = day;
      }
    }
    if (bestDay >= 0) insights.push(`Los ${DAY_NAMES[bestDay].toLowerCase()}s tienes tu mejor rendimiento.`);
  }

  const totalIncome = withMetrics.reduce((s, x) => s + x.metrics.totalIncome, 0);
  if (totalIncome > 0) {
    const totalExpense = withMetrics.reduce((s, x) => s + x.metrics.totalExpense, 0);
    const pct = Math.round((totalExpense / totalIncome) * 100);
    insights.push(`Tus gastos de jornada representan ${pct}% de tus ingresos por jornada.`);
  }

  const kmThisWeek = withMetrics
    .filter((x) => keys.includes(x.session.date))
    .reduce((s, x) => s + (x.metrics.km ?? 0), 0);
  if (kmThisWeek > 0) insights.push(`Esta semana recorriste ${Math.round(kmThisWeek)} km.`);

  const best = [...withMetrics].sort((a, b) => b.metrics.netProfit - a.metrics.netProfit)[0];
  if (best) {
    const dayLabel = new Date(best.session.date + "T00:00:00").toLocaleDateString("es-MX", {
      weekday: "long",
    });
    insights.push(`Tu mejor jornada fue el ${dayLabel} con ${formatMx(best.metrics.netProfit)} de ganancia.`);
  }

  return insights;
}

function formatMx(n: number): string {
  return `$${n.toLocaleString("es-MX", { maximumFractionDigits: 0 })}`;
}
