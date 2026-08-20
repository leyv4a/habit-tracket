import { openDB, type IDBPDatabase } from "idb";
import { WorkExpense, WorkSession } from "@/lib/finance-types";

const DB_NAME = "habito-offline";
const DB_VERSION = 1;

export type QueueActionType = "start" | "expense" | "finish";

export interface QueueAction {
  id: string; // queue entry id, distinct from the domain object's id
  type: QueueActionType;
  payload: any;
  createdAt: string;
}

export interface JornadaCache {
  key: "current";
  session: WorkSession | null;
  expenses: WorkExpense[];
  updatedAt: string;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb() {
  if (typeof window === "undefined") {
    throw new Error("Offline DB is client-only");
  }
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("jornada_queue")) {
          db.createObjectStore("jornada_queue", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("jornada_cache")) {
          db.createObjectStore("jornada_cache", { keyPath: "key" });
        }
      },
    });
  }
  return dbPromise;
}

export async function getCache(): Promise<JornadaCache | null> {
  const db = await getDb();
  return (await db.get("jornada_cache", "current")) ?? null;
}

export async function setCache(cache: Omit<JornadaCache, "key">): Promise<void> {
  const db = await getDb();
  await db.put("jornada_cache", { key: "current", ...cache });
}

export async function enqueue(action: Omit<QueueAction, "id" | "createdAt">): Promise<QueueAction> {
  const db = await getDb();
  const entry: QueueAction = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...action,
  };
  await db.add("jornada_queue", entry);
  return entry;
}

export async function listQueue(): Promise<QueueAction[]> {
  const db = await getDb();
  const all = await db.getAll("jornada_queue");
  return all.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function dequeue(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("jornada_queue", id);
}

/** Rewrites any queued action still referencing the client-generated
 * session id to the real id the server assigned once "start" synced. */
export async function remapSessionId(localId: string, realId: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction("jornada_queue", "readwrite");
  const all = await tx.store.getAll();
  for (const item of all) {
    if (item.payload?.sessionId === localId) {
      item.payload.sessionId = realId;
      await tx.store.put(item);
    }
  }
  await tx.done;
}
