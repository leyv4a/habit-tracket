import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { JornadaOfflineShell } from "@/components/finance/jornada-offline-shell";
import { getActiveSession, listSessionExpenses } from "@/lib/work-sessions";

export default async function JornadaPage() {
  const session = await getActiveSession();
  const expenses = session ? await listSessionExpenses(session.id) : [];

  return (
    <>
      <FinanceTopbar title="Jornada" subtitle="Mide la rentabilidad real de tu trabajo" />
      <FinanceNav />
      <JornadaOfflineShell initialSession={session} initialExpenses={expenses} />
    </>
  );
}
