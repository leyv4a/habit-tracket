import Link from "next/link";
import { History } from "lucide-react";
import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { StartSessionForm } from "@/components/finance/start-session-form";
import { ActiveSessionPanel } from "@/components/finance/active-session-panel";
import { getActiveSession, listSessionExpenses } from "@/lib/work-sessions";

export default async function JornadaPage() {
  const session = await getActiveSession();
  const expenses = session ? await listSessionExpenses(session.id) : [];

  return (
    <>
      <FinanceTopbar title="Jornada" subtitle="Mide la rentabilidad real de tu trabajo" />
      <FinanceNav />
      {session ? (
        <ActiveSessionPanel session={session} expenses={expenses} />
      ) : (
        <div className="px-4 sm:px-7 py-5 sm:py-6">
          <StartSessionForm />
          <div className="text-center mt-6">
            <Link
              href="/finanzas/jornada/historial"
              className="inline-flex items-center gap-1.5 text-[12.5px] text-muted hover:text-text"
            >
              <History size={13} />
              Ver mis jornadas anteriores
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
