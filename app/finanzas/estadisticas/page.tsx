import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { StatCard } from "@/components/stat-card";
import { IncomeExpenseChart } from "@/components/finance/charts/income-expense-chart";
import { CategoryPieChart } from "@/components/finance/charts/category-pie-chart";
import { SessionProfitChart } from "@/components/finance/charts/session-profit-chart";
import { NetWorthChart } from "@/components/finance/charts/networth-chart";
import { monthlyIncomeExpense, expenseByCategoryThisMonth, gasolinaMonthly } from "@/lib/stats-charts";
import { listSessionHistory, listSessionExpenses, computeSessionMetrics } from "@/lib/work-sessions";
import { weeklyJornadaStats, monthlyJornadaStats, jornadaInsights } from "@/lib/jornada-stats";
import { listNetWorthHistory } from "@/lib/networth";
import { formatCurrency, formatKm } from "@/lib/finance-format";

export default async function EstadisticasPage() {
  const [incomeExpense, categoryBreakdown, gasolina, sessions, weekly, monthly, insights, netWorthHistory] =
    await Promise.all([
      monthlyIncomeExpense(6),
      expenseByCategoryThisMonth(),
      gasolinaMonthly(6),
      listSessionHistory(10),
      weeklyJornadaStats(),
      monthlyJornadaStats(),
      jornadaInsights(),
      listNetWorthHistory(180),
    ]);

  const sessionProfitData = await Promise.all(
    sessions
      .slice()
      .reverse()
      .map(async (s) => {
        const m = computeSessionMetrics(s, await listSessionExpenses(s.id));
        return {
          label: new Date(s.date + "T00:00:00").toLocaleDateString("es-MX", { day: "numeric", month: "short" }),
          profit: Math.round(m.netProfit),
          profitPerHour: m.profitPerHour,
        };
      })
  );

  return (
    <>
      <FinanceTopbar title="Estadísticas" subtitle="Gráficas y rentabilidad de tus jornadas" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6 flex flex-col gap-6">
        <section>
          <h3 className="text-[14px] font-bold mb-3">Ingresos vs gastos (6 meses)</h3>
          <div className="bg-surface border border-borderSoft rounded-lg p-4">
            <IncomeExpenseChart data={incomeExpense} />
          </div>
        </section>

        <section>
          <h3 className="text-[14px] font-bold mb-3">Gastos por categoría (este mes)</h3>
          <div className="bg-surface border border-borderSoft rounded-lg p-4">
            <CategoryPieChart data={categoryBreakdown} />
          </div>
        </section>

        <section>
          <h3 className="text-[14px] font-bold mb-3">Patrimonio — evolución</h3>
          <div className="bg-surface border border-borderSoft rounded-lg p-4">
            <NetWorthChart data={netWorthHistory} />
          </div>
        </section>

        <section>
          <h3 className="text-[14px] font-bold mb-3">Ganancia por jornada (últimas {sessions.length})</h3>
          <div className="bg-surface border border-borderSoft rounded-lg p-4">
            <SessionProfitChart data={sessionProfitData} />
          </div>
        </section>

        <section>
          <h3 className="text-[14px] font-bold mb-3">Gasto de gasolina (6 meses)</h3>
          <div className="bg-surface border border-borderSoft rounded-lg p-4">
            <IncomeExpenseChart
              data={gasolina.map((g) => ({ month: g.label, income: 0, expense: g.value }))}
            />
          </div>
        </section>

        <section>
          <h3 className="text-[14px] font-bold mb-3">Jornada — esta semana</h3>
          <JornadaStatsGrid stats={weekly} />
        </section>

        <section>
          <h3 className="text-[14px] font-bold mb-3">Jornada — este mes</h3>
          <JornadaStatsGrid stats={monthly} />
        </section>

        {insights.length > 0 && (
          <section>
            <h3 className="text-[14px] font-bold mb-3">Análisis de rentabilidad</h3>
            <div className="flex flex-col gap-2">
              {insights.map((text, i) => (
                <div key={i} className="bg-surface2 border border-borderSoft rounded-md px-3.5 py-2.5 text-[12.5px]">
                  {text}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

function JornadaStatsGrid({
  stats,
}: {
  stats: Awaited<ReturnType<typeof weeklyJornadaStats>>;
}) {
  if (stats.count === 0) {
    return (
      <div className="text-center py-8 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
        Sin jornadas en este periodo.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      <StatCard label="Jornadas" value={stats.count} foot="Completadas" />
      <StatCard label="Ganancia total" value={formatCurrency(stats.totalProfit)} foot="Ingresos − gastos" accent />
      <StatCard label="Horas trabajadas" value={stats.totalHours.toFixed(1)} foot="Total" />
      <StatCard label="Kilómetros" value={formatKm(stats.totalKm)} foot="Total" />
      <StatCard
        label="Ganancia/hora"
        value={stats.avgProfitPerHour !== null ? formatCurrency(stats.avgProfitPerHour) : "—"}
        foot="Promedio"
      />
      <StatCard
        label="Ganancia/km"
        value={stats.avgProfitPerKm !== null ? formatCurrency(stats.avgProfitPerKm) : "—"}
        foot="Promedio"
      />
    </div>
  );
}
