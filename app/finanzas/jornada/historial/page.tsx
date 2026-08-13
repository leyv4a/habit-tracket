import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { SessionHistoryCard } from "@/components/finance/session-history-card";
import { listSessionHistory, listSessionExpenses, computeSessionMetrics } from "@/lib/work-sessions";

export default async function JornadaHistorialPage() {
  const sessions = await listSessionHistory(60);
  const withMetrics = await Promise.all(
    sessions.map(async (s) => ({
      session: s,
      metrics: computeSessionMetrics(s, await listSessionExpenses(s.id)),
    }))
  );

  return (
    <>
      <FinanceTopbar title="Mis jornadas" subtitle="Historial de jornadas finalizadas" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        {withMetrics.length === 0 ? (
          <div className="text-center py-10 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            Todavía no tienes jornadas finalizadas.
          </div>
        ) : (
          withMetrics.map(({ session, metrics }) => (
            <SessionHistoryCard key={session.id} session={session} metrics={metrics} />
          ))
        )}
      </div>
    </>
  );
}
