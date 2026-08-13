import { WorkExpense, WorkSession, SessionMetrics } from "@/lib/finance-types";
import { formatCurrency, formatDuration, formatKm } from "@/lib/finance-format";
import { WORK_EXPENSE_CATEGORIES, FIN_ICON_MAP } from "@/lib/finance-categories";

export function SessionSummary({
  session,
  expenses,
  metrics,
}: {
  session: WorkSession;
  expenses: WorkExpense[];
  metrics: SessionMetrics;
}) {
  const expenseByCategory = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Metric label="Tiempo" value={formatDuration(metrics.durationMinutes)} />
        <Metric label="Distancia" value={formatKm(metrics.km)} />
        <Metric label="Ingresos" value={formatCurrency(metrics.totalIncome)} tone="success" />
        <Metric label="Gastos" value={formatCurrency(metrics.totalExpense)} />
      </div>

      <div className="bg-surface2 border border-borderSoft rounded-lg p-4 text-center">
        <div className="text-[11px] uppercase tracking-wide text-faint font-semibold">
          Ganancia neta
        </div>
        <div className="font-mono text-[28px] font-bold mt-1">
          {formatCurrency(metrics.netProfit)}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <MiniMetric label="Ingreso/hora" value={metrics.incomePerHour} />
        <MiniMetric label="Ganancia/hora" value={metrics.profitPerHour} />
        <MiniMetric label="Ingreso/km" value={metrics.incomePerKm} />
        <MiniMetric label="Gasto/km" value={metrics.expensePerKm} />
        <MiniMetric label="Ganancia/km" value={metrics.profitPerKm} />
      </div>

      {expenses.length > 0 && (
        <div>
          <h4 className="text-[12.5px] font-semibold mb-2">Gastos por categoría</h4>
          <div className="flex flex-col gap-1.5">
            {Object.entries(expenseByCategory).map(([cat, amount]) => {
              const meta = WORK_EXPENSE_CATEGORIES.find((c) => c.id === cat);
              const Icon = meta ? FIN_ICON_MAP[meta.icon] : undefined;
              return (
                <div
                  key={cat}
                  className="flex items-center gap-2.5 bg-surface border border-borderSoft rounded-md px-3 py-2"
                >
                  {Icon && <Icon size={14} className="text-muted shrink-0" />}
                  <span className="flex-1 text-[12.5px]">{meta?.name ?? cat}</span>
                  <span className="font-mono text-[12.5px] font-semibold">
                    {formatCurrency(amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {session.incomeGoal != null && (
        <GoalProgress goal={session.incomeGoal} income={metrics.totalIncome} />
      )}
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: "success" }) {
  return (
    <div className="bg-surface border border-borderSoft rounded-lg p-3.5">
      <div className="text-[10.5px] uppercase tracking-wide text-faint font-semibold">{label}</div>
      <div className={`font-mono text-[18px] font-semibold mt-1 ${tone === "success" ? "text-success" : ""}`}>
        {value}
      </div>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="bg-surface border border-borderSoft rounded-lg p-3 text-center">
      <div className="text-[10px] text-muted">{label}</div>
      <div className="font-mono text-[13.5px] font-semibold mt-0.5">
        {value === null ? "—" : formatCurrency(value)}
      </div>
    </div>
  );
}

function GoalProgress({ goal, income }: { goal: number; income: number }) {
  const pct = Math.min(100, Math.round((income / goal) * 100));
  const reached = income >= goal;
  return (
    <div className="bg-surface border border-borderSoft rounded-lg p-3.5">
      <div className="flex items-center justify-between text-[12px] mb-2">
        <span className="text-muted">Meta del día</span>
        <span className="font-mono font-semibold">
          {formatCurrency(income)} / {formatCurrency(goal)}
        </span>
      </div>
      <div className="h-1.5 rounded bg-surface3 overflow-hidden">
        <div
          className={`h-full rounded ${reached ? "bg-success" : "bg-ink"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {reached && (
        <p className="text-[11.5px] text-success font-medium mt-2">
          Meta alcanzada — superada por {formatCurrency(income - goal)}
        </p>
      )}
    </div>
  );
}
