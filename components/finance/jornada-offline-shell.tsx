"use client";

import Link from "next/link";
import { History } from "lucide-react";
import { WorkExpense, WorkSession } from "@/lib/finance-types";
import { useJornadaOffline } from "@/hooks/use-jornada-offline";
import { OfflineBanner } from "./offline-banner";
import { StartSessionForm } from "./start-session-form";
import { ActiveSessionPanel } from "./active-session-panel";

export function JornadaOfflineShell({
  initialSession,
  initialExpenses,
}: {
  initialSession: WorkSession | null;
  initialExpenses: WorkExpense[];
}) {
  const { session, expenses, online, pending, startSession, addExpense, finishSession } = useJornadaOffline({
    session: initialSession,
    expenses: initialExpenses,
  });

  return (
    <>
      <OfflineBanner online={online} pending={pending} />
      {session && session.status === "active" ? (
        <ActiveSessionPanel
          session={session}
          expenses={expenses}
          onAddExpense={addExpense}
          onFinish={finishSession}
        />
      ) : (
        <div className="px-4 sm:px-7 py-5 sm:py-6">
          <StartSessionForm onStart={startSession} />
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
