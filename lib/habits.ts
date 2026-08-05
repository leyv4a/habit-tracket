import { v4 as uuid } from "uuid";
import { db } from "./db";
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
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getAllHabits(): Habit[] {
  const rows = db
    .prepare(`SELECT * FROM habits ORDER BY active DESC, created_at ASC`)
    .all();
  return rows.map(rowToHabit);
}

export function getActiveHabits(): Habit[] {
  return getAllHabits().filter((h) => h.active);
}

/** Attaches this habit's checks that fall within the given ISO date keys. */
export function withChecks(habit: Habit, dateKeys: string[]): HabitWithChecks {
  const placeholders = dateKeys.map(() => "?").join(",");
  const rows = dateKeys.length
    ? db
        .prepare(
          `SELECT date, status FROM habit_checks WHERE habit_id = ? AND date IN (${placeholders})`
        )
        .all(habit.id, ...dateKeys)
    : [];
  const checks: Record<string, CheckStatus> = {};
  for (const r of rows as any[]) checks[r.date] = r.status;
  return { ...habit, checks };
}

export function getHabitsWithChecks(
  dateKeys: string[],
  onlyActive = true
): HabitWithChecks[] {
  const habits = onlyActive ? getActiveHabits() : getAllHabits();
  return habits.map((h) => withChecks(h, dateKeys));
}

export function createHabit(input: HabitInput): Habit {
  const id = uuid();
  const ts = nowIso();
  db.prepare(
    `INSERT INTO habits (id, name, description, category, color, icon, priority, weekly_goal, start_date, end_date, active, created_at, updated_at)
     VALUES (@id, @name, @description, @category, @color, @icon, @priority, @weeklyGoal, @startDate, @endDate, 1, @createdAt, @updatedAt)`
  ).run({
    id,
    name: input.name,
    description: input.description ?? "",
    category: input.category,
    color: input.color,
    icon: input.icon,
    priority: input.priority,
    weeklyGoal: input.weeklyGoal,
    startDate: input.startDate ?? ts.slice(0, 10),
    endDate: input.endDate ?? null,
    createdAt: ts,
    updatedAt: ts,
  });
  return rowToHabit(db.prepare(`SELECT * FROM habits WHERE id = ?`).get(id));
}

export function updateHabit(id: string, input: HabitInput): Habit {
  db.prepare(
    `UPDATE habits SET name=@name, description=@description, category=@category, color=@color,
       icon=@icon, priority=@priority, weekly_goal=@weeklyGoal, end_date=@endDate, updated_at=@updatedAt
     WHERE id=@id`
  ).run({
    id,
    name: input.name,
    description: input.description ?? "",
    category: input.category,
    color: input.color,
    icon: input.icon,
    priority: input.priority,
    weeklyGoal: input.weeklyGoal,
    endDate: input.endDate ?? null,
    updatedAt: nowIso(),
  });
  return rowToHabit(db.prepare(`SELECT * FROM habits WHERE id = ?`).get(id));
}

export function setHabitActive(id: string, active: boolean) {
  db.prepare(`UPDATE habits SET active=?, updated_at=? WHERE id=?`).run(
    active ? 1 : 0,
    nowIso(),
    id
  );
}

export function deleteHabit(id: string) {
  db.prepare(`DELETE FROM habits WHERE id=?`).run(id);
}

export function duplicateHabit(id: string): Habit {
  const original = rowToHabit(
    db.prepare(`SELECT * FROM habits WHERE id=?`).get(id)
  );
  return createHabit({
    name: `${original.name} (copia)`,
    description: original.description,
    category: original.category,
    color: original.color,
    icon: original.icon,
    priority: original.priority,
    weeklyGoal: original.weeklyGoal,
  });
}

/** Cycles a day's check: none -> done -> partial -> none. */
export function cycleCheck(habitId: string, date: string) {
  const existing = db
    .prepare(`SELECT status FROM habit_checks WHERE habit_id=? AND date=?`)
    .get(habitId, date) as { status: CheckStatus } | undefined;

  if (!existing) {
    db.prepare(
      `INSERT INTO habit_checks (id, habit_id, date, status, created_at) VALUES (?,?,?,?,?)`
    ).run(uuid(), habitId, date, "done", nowIso());
  } else if (existing.status === "done") {
    db.prepare(
      `UPDATE habit_checks SET status='partial' WHERE habit_id=? AND date=?`
    ).run(habitId, date);
  } else {
    db.prepare(`DELETE FROM habit_checks WHERE habit_id=? AND date=?`).run(
      habitId,
      date
    );
  }
}

export function setCheck(habitId: string, date: string, status: CheckStatus | null) {
  if (status === null) {
    db.prepare(`DELETE FROM habit_checks WHERE habit_id=? AND date=?`).run(
      habitId,
      date
    );
    return;
  }
  db.prepare(
    `INSERT INTO habit_checks (id, habit_id, date, status, created_at)
     VALUES (?,?,?,?,?)
     ON CONFLICT(habit_id, date) DO UPDATE SET status=excluded.status`
  ).run(uuid(), habitId, date, status, nowIso());
}
