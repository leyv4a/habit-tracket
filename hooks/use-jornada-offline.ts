"use client";

import { useCallback, useEffect, useState } from "react";
import { WorkExpense, WorkSession } from "@/lib/finance-types";
import * as sync from "@/lib/offline/jornada-sync";

export function useJornadaOffline(initial: { session: WorkSession | null; expenses: WorkExpense[] }) {
  const [session, setSession] = useState<WorkSession | null>(initial.session);
  const [expenses, setExpenses] = useState<WorkExpense[]>(initial.expenses);
  const [online, setOnline] = useState(sync.isOnline());
  const [pending, setPending] = useState(0);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const state = await sync.getLocalState();
    setSession(state.session);
    setExpenses(state.expenses);
    setPending(await sync.pendingCount());
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await sync.seedCacheFromServer(initial.session, initial.expenses);
      if (mounted) {
        await refresh();
        setReady(true);
        sync.trySync();
      }
    })();

    const unsubscribe = sync.subscribe(() => refresh());
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      mounted = false;
      unsubscribe();
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    session,
    expenses,
    online,
    pending,
    ready,
    startSession: sync.startSessionOffline,
    addExpense: sync.addExpenseOffline,
    finishSession: sync.finishSessionOffline,
  };
}
