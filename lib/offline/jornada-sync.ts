import { WorkExpense, WorkExpenseCategory, WorkSession } from "@/lib/finance-types";
import * as offlineDb from "./db";

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((l) => l());
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isOnline(): boolean {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

/** Loads what should render right now: server-fetched state if we have
 * network, otherwise the last cached snapshot (already reflecting any
 * offline actions taken, since those are applied optimistically below). */
export async function getLocalState(): Promise<{ session: WorkSession | null; expenses: WorkExpense[] }> {
  const cache = await offlineDb.getCache();
  return { session: cache?.session ?? null, expenses: cache?.expenses ?? [] };
}

export async function seedCacheFromServer(session: WorkSession | null, expenses: WorkExpense[]) {
  // Never clobber a still-unsynced local session with an empty server
  // snapshot — that would erase offline work in progress.
  const queue = await offlineDb.listQueue();
  if (queue.length > 0) return;
  await offlineDb.setCache({ session, expenses, updatedAt: new Date().toISOString() });
}

export async function pendingCount(): Promise<number> {
  return (await offlineDb.listQueue()).length;
}

// ---------- Mutations (called by the UI) ----------

export async function startSessionOffline(input: {
  vehicle?: string;
  odometerStart?: number | null;
  incomeGoal?: number | null;
}): Promise<WorkSession> {
  const localId = crypto.randomUUID();
  const now = new Date();
  const localSession: WorkSession = {
    id: localId,
    date: now.toISOString().slice(0, 10),
    startTime: now.toTimeString().slice(0, 5),
    endTime: null,
    vehicle: input.vehicle ?? "",
    odometerStart: input.odometerStart ?? null,
    odometerEnd: null,
    incomeGoal: input.incomeGoal ?? null,
    cashIncome: 0,
    cardIncome: 0,
    transferIncome: 0,
    otherIncome: 0,
    status: "active",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  await offlineDb.setCache({ session: localSession, expenses: [], updatedAt: now.toISOString() });
  await offlineDb.enqueue({ type: "start", payload: { ...input, localId } });
  notify();
  trySync();
  return localSession;
}

export async function addExpenseOffline(
  sessionId: string,
  input: {
    category: WorkExpenseCategory;
    amount?: number;
    paymentMethod?: string;
    description?: string;
    odometer?: number | null;
    liters?: number | null;
    pricePerLiter?: number | null;
    gasStation?: string | null;
  }
): Promise<WorkExpense> {
  const now = new Date();
  const amount = input.amount ?? (input.liters && input.pricePerLiter ? input.liters * input.pricePerLiter : 0);
  const localExpense: WorkExpense = {
    id: crypto.randomUUID(),
    sessionId,
    amount,
    category: input.category,
    time: now.toTimeString().slice(0, 5),
    paymentMethod: input.paymentMethod ?? "",
    description: input.description ?? "",
    odometer: input.odometer ?? null,
    liters: input.liters ?? null,
    pricePerLiter: input.pricePerLiter ?? null,
    gasStation: input.gasStation ?? null,
    createdAt: now.toISOString(),
  };

  const cache = await offlineDb.getCache();
  const expenses = [...(cache?.expenses ?? []), localExpense];
  await offlineDb.setCache({ session: cache?.session ?? null, expenses, updatedAt: now.toISOString() });
  await offlineDb.enqueue({ type: "expense", payload: { sessionId, ...input, amount } });
  notify();
  trySync();
  return localExpense;
}

export async function finishSessionOffline(
  sessionId: string,
  input: { odometerEnd?: number | null; cashIncome: number; cardIncome: number; transferIncome: number; otherIncome: number }
): Promise<void> {
  const now = new Date();
  const cache = await offlineDb.getCache();
  if (cache?.session) {
    const updated: WorkSession = {
      ...cache.session,
      endTime: now.toTimeString().slice(0, 5),
      odometerEnd: input.odometerEnd ?? cache.session.odometerEnd,
      cashIncome: input.cashIncome,
      cardIncome: input.cardIncome,
      transferIncome: input.transferIncome,
      otherIncome: input.otherIncome,
      status: "finished",
      updatedAt: now.toISOString(),
    };
    await offlineDb.setCache({ session: updated, expenses: cache.expenses, updatedAt: now.toISOString() });
  }
  await offlineDb.enqueue({ type: "finish", payload: { sessionId, ...input } });
  notify();
  trySync();
}

// ---------- Sync ----------

let syncing = false;

export async function trySync(): Promise<void> {
  if (syncing || !isOnline()) return;
  syncing = true;
  try {
    const queue = await offlineDb.listQueue();
    for (const action of queue) {
      const ok = await syncOne(action);
      if (!ok) break; // stop on first failure, keep order, retry later
      await offlineDb.dequeue(action.id);
    }
    // Once the queue is drained, pull the authoritative server state.
    if ((await offlineDb.listQueue()).length === 0) {
      await refreshFromServer();
    }
    notify();
  } finally {
    syncing = false;
  }
}

async function syncOne(action: offlineDb.QueueAction): Promise<boolean> {
  try {
    if (action.type === "start") {
      const { localId, ...payload } = action.payload;
      const res = await fetch("/api/jornada/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return false;
      const { session } = (await res.json()) as { session: WorkSession };
      await offlineDb.remapSessionId(localId, session.id);
      const cache = await offlineDb.getCache();
      if (cache && cache.session && cache.session.id === localId) {
        await offlineDb.setCache({
          session: { ...cache.session, id: session.id },
          expenses: cache.expenses.map((e) => (e.sessionId === localId ? { ...e, sessionId: session.id } : e)),
          updatedAt: new Date().toISOString(),
        });
      }
      return true;
    }

    if (action.type === "expense") {
      const res = await fetch("/api/jornada/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action.payload),
      });
      return res.ok;
    }

    if (action.type === "finish") {
      const res = await fetch("/api/jornada/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action.payload),
      });
      return res.ok;
    }
    return true;
  } catch {
    return false; // offline or network error — leave queued, try again later
  }
}

async function refreshFromServer(): Promise<void> {
  try {
    const res = await fetch("/api/jornada/state");
    if (!res.ok) return;
    const { session, expenses } = (await res.json()) as { session: WorkSession | null; expenses: WorkExpense[] };
    await offlineDb.setCache({ session, expenses, updatedAt: new Date().toISOString() });
  } catch {
    // stay on cached state
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => trySync());
}
