import Link from "next/link";
import { WorkSession, WorkExpense, SessionMetrics } from "@/lib/finance-types";
import { formatCurrency, formatDuration, formatKm } from "@/lib/finance-format";

export function SessionHistoryCard({
  session,
  metrics,
}: {
  session: WorkSession;
  metrics: SessionMetrics;
}) {
  const dateLabel = new Date(session.date + "T00:00:00").toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
  });

  return (
    <Link
      href={`/finanzas/jornada/${session.id}`}
      className="block bg-surface border border-borderSoft rounded-md px-4 py-3.5 mb-2"
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[13.5px] capitalize">{dateLabel}</span>
        <span className="font-mono text-[15px] font-bold">{formatCurrency(metrics.netProfit)}</span>
      </div>
      <div className="flex items-center gap-3 mt-1.5 text-[11.5px] text-muted flex-wrap">
        <span>{formatDuration(metrics.durationMinutes)}</span>
        <span>{formatKm(metrics.km)}</span>
        <span>{formatCurrency(metrics.totalIncome)} ingresos</span>
        <span>{formatCurrency(metrics.totalExpense)} gastos</span>
      </div>
    </Link>
  );
}
