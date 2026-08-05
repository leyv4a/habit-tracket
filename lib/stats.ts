import { DashboardStats, HabitWithChecks } from "./types";

export const DAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function toKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** Monday..Sunday ISO date keys for the week containing `reference`. */
export function weekKeys(reference: Date = new Date()): string[] {
  const day = (reference.getDay() + 6) % 7; // 0 = Monday
  const monday = new Date(reference);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(reference.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toKey(d);
  });
}

export function todayKey(reference: Date = new Date()) {
  return toKey(reference);
}

export function todayIndex(reference: Date = new Date()) {
  return (reference.getDay() + 6) % 7;
}

function checkValue(status: "done" | "partial" | undefined): number {
  if (status === "done") return 1;
  if (status === "partial") return 0.5;
  return 0;
}

export function weeklyComplianceFor(
  habits: HabitWithChecks[],
  keys: string[]
): number {
  if (!habits.length) return 0;
  let total = 0;
  const possible = habits.length * keys.length;
  for (const h of habits) {
    for (const k of keys) total += checkValue(h.checks[k]);
  }
  return possible ? Math.round((total / possible) * 100) : 0;
}

/** Consecutive days (ending today, walking backward) where every active
 * habit was fully completed — i.e. "perfect day" streak. */
export function currentStreak(habits: HabitWithChecks[], keys: string[]): number {
  if (!habits.length) return 0;
  const idx = todayIndex();
  let streak = 0;
  for (let i = idx; i >= 0; i--) {
    const k = keys[i];
    const allDone = habits.every((h) => h.checks[k] === "done");
    if (allDone) streak++;
    else break;
  }
  return streak;
}

export function bestStreakInWeek(habits: HabitWithChecks[], keys: string[]): number {
  if (!habits.length) return 0;
  let best = 0;
  let run = 0;
  for (const k of keys) {
    const allDone = habits.every((h) => h.checks[k] === "done");
    if (allDone) {
      run++;
      best = Math.max(best, run);
    } else run = 0;
  }
  return Math.max(best, currentStreak(habits, keys));
}

export function dashboardStats(habits: HabitWithChecks[]): DashboardStats {
  const keys = weekKeys();
  const today = todayKey();
  const total = habits.length;
  const completedToday = habits.filter((h) => h.checks[today] === "done").length;

  return {
    total,
    completedToday,
    pendingToday: total - completedToday,
    weeklyCompliance: weeklyComplianceFor(habits, keys),
    currentStreak: currentStreak(habits, keys),
    bestStreak: bestStreakInWeek(habits, keys),
  };
}

export function statusLabel(pct: number): string {
  if (pct >= 90) return "Excelente";
  if (pct >= 70) return "Bueno";
  if (pct >= 40) return "Regular";
  return "Necesita mejora";
}

export function habitWeeklyRow(habit: HabitWithChecks, keys: string[]) {
  let done = 0;
  let partial = 0;
  for (const k of keys) {
    if (habit.checks[k] === "done") done++;
    else if (habit.checks[k] === "partial") partial++;
  }
  const pct = Math.round(((done + partial * 0.5) / keys.length) * 100);
  return { done, partial, pct, status: statusLabel(pct) };
}
