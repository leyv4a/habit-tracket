import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { CheckStatus, Habit, HabitInput, HabitWithChecks } from "./types";

function nowIso() {
  return new Date().toISOString();
}

function rowToHabit(row: any): Habit {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    color: row.color,
    icon: row.icon,
    priority: row.priority,
    weeklyGoal: row.weekly_goal,
    startDate: row.start_date,
    endDate: row.end_date,
    active: !!row.active,
    reminders: row.reminders ? JSON.parse(row.reminders as string) : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Clamps to the product rule: at most 3 reminder times per habit. */
function normalizeReminders(reminders?: string[]): string[] {
  return (reminders ?? []).filter(Boolean).slice(0, 3);
}

export async function getAllHabits(): Promise<Habit[]> {
  await ensureMigrated();
  const res = await db.execute(
    `SELECT * FROM habits ORDER BY active DESC, created_at ASC`
  );
  return res.rows.map(rowToHabit);
}

export async function getActiveHabits(): Promise<Habit[]> {
  const habits = await getAllHabits();
  return habits.filter((h) => h.active);
}

/** Attaches this habit's checks that fall within the given ISO date keys. */
export async function withChecks(
  habit: Habit,
  dateKeys: string[]
): Promise<HabitWithChecks> {
  if (!dateKeys.length) return { ...habit, checks: {} };
  const placeholders = dateKeys.map(() => "?").join(",");
  const res = await db.execute({
    sql: `SELECT date, status FROM habit_checks WHERE habit_id = ? AND date IN (${placeholders})`,
    args: [habit.id, ...dateKeys],
  });
  const checks: Record<string, CheckStatus> = {};
  for (const r of res.rows) checks[r.date as string] = r.status as CheckStatus;
  return { ...habit, checks };
}

export async function getHabitsWithChecks(
  dateKeys: string[],
  onlyActive = true
): Promise<HabitWithChecks[]> {
  const habits = onlyActive ? await getActiveHabits() : await getAllHabits();
  return Promise.all(habits.map((h) => withChecks(h, dateKeys)));
}

export async function createHabit(input: HabitInput): Promise<Habit> {
  await ensureMigrated();
  const id = uuid();
  const ts = nowIso();
  await db.execute({
    sql: `INSERT INTO habits (id, name, description, category, color, icon, priority, weekly_goal, start_date, end_date, active, reminders, created_at, updated_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,1,?,?,?)`,
    args: [
      id,
      input.name,
      input.description ?? "",
      input.category,
      input.color,
      input.icon,
      input.priority,
      input.weeklyGoal,
      input.startDate ?? ts.slice(0, 10),
      input.endDate ?? null,
      JSON.stringify(normalizeReminders(input.reminders)),
      ts,
      ts,
    ],
  });
  const res = await db.execute({ sql: `SELECT * FROM habits WHERE id = ?`, args: [id] });
  return rowToHabit(res.rows[0]);
}

export async function updateHabit(id: string, input: HabitInput): Promise<Habit> {
  await ensureMigrated();
  await db.execute({
    sql: `UPDATE habits SET name=?, description=?, category=?, color=?, icon=?,
            priority=?, weekly_goal=?, end_date=?, reminders=?, updated_at=?
          WHERE id=?`,
    args: [
      input.name,
      input.description ?? "",
      input.category,
      input.color,
      input.icon,
      input.priority,
      input.weeklyGoal,
      input.endDate ?? null,
      JSON.stringify(normalizeReminders(input.reminders)),
      nowIso(),
      id,
    ],
  });
  const res = await db.execute({ sql: `SELECT * FROM habits WHERE id = ?`, args: [id] });
  return rowToHabit(res.rows[0]);
}

export async function setHabitActive(id: string, active: boolean) {
  await ensureMigrated();
  await db.execute({
    sql: `UPDATE habits SET active=?, updated_at=? WHERE id=?`,
    args: [active ? 1 : 0, nowIso(), id],
  });
}

export async function deleteHabit(id: string) {
  await ensureMigrated();
  await db.execute({ sql: `DELETE FROM habits WHERE id=?`, args: [id] });
}

export async function duplicateHabit(id: string): Promise<Habit> {
  await ensureMigrated();
  const res = await db.execute({ sql: `SELECT * FROM habits WHERE id=?`, args: [id] });
  const original = rowToHabit(res.rows[0]);
  return createHabit({
    name: `${original.name} (copia)`,
    description: original.description,
    category: original.category,
    color: original.color,
    icon: original.icon,
    priority: original.priority,
    weeklyGoal: original.weeklyGoal,
    reminders: original.reminders,
  });
}

/** Cycles a day's check: none -> done -> partial -> none. */
export async function cycleCheck(habitId: string, date: string) {
  await ensureMigrated();
  const habitExists = await db.execute({
    sql: `SELECT 1 FROM habits WHERE id = ?`,
    args: [habitId],
  });
  if (habitExists.rows.length === 0) return;

  const existing = await db.execute({
    sql: `SELECT status FROM habit_checks WHERE habit_id=? AND date=?`,
    args: [habitId, date],
  });

  if (existing.rows.length === 0) {
    await db.execute({
      sql: `INSERT INTO habit_checks (id, habit_id, date, status, created_at) VALUES (?,?,?,?,?)`,
      args: [uuid(), habitId, date, "done", nowIso()],
    });
  } else if (existing.rows[0].status === "done") {
    await db.execute({
      sql: `UPDATE habit_checks SET status='partial' WHERE habit_id=? AND date=?`,
      args: [habitId, date],
    });
  } else {
    await db.execute({
      sql: `DELETE FROM habit_checks WHERE habit_id=? AND date=?`,
      args: [habitId, date],
    });
  }
}

export async function setCheck(
  habitId: string,
  date: string,
  status: CheckStatus | null
) {
  await ensureMigrated();
  const habitExists = await db.execute({
    sql: `SELECT 1 FROM habits WHERE id = ?`,
    args: [habitId],
  });
  if (habitExists.rows.length === 0) return;

  if (status === null) {
    await db.execute({
      sql: `DELETE FROM habit_checks WHERE habit_id=? AND date=?`,
      args: [habitId, date],
    });
    return;
  }
  await db.execute({
    sql: `INSERT INTO habit_checks (id, habit_id, date, status, created_at)
          VALUES (?,?,?,?,?)
          ON CONFLICT(habit_id, date) DO UPDATE SET status=excluded.status`,
    args: [uuid(), habitId, date, status, nowIso()],
  });
}
