import { notFound } from "next/navigation";
import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { SessionSummary } from "@/components/finance/session-summary";
import { getSession, listSessionExpenses, computeSessionMetrics } from "@/lib/work-sessions";

export default async function JornadaDetailPage({ params }: { params: { id: string } }) {
  const session = await getSession(params.id);
  if (!session) notFound();

  const expenses = await listSessionExpenses(session.id);
  const metrics = computeSessionMetrics(session, expenses);
  const dateLabel = new Date(session.date + "T00:00:00").toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <FinanceTopbar title="Jornada completada" subtitle={dateLabel} />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6 max-w-lg mx-auto">
        <SessionSummary session={session} expenses={expenses} metrics={metrics} />
      </div>
    </>
  );
}
