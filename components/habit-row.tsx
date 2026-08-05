import { ICON_MAP } from "@/lib/icons";
import { categoryName } from "@/lib/categories";
import { HabitWithChecks } from "@/lib/types";
import { Activity, Bell } from "lucide-react";
import { HabitRowActions } from "./habit-row-actions";
import { TodayToggle } from "./today-toggle";

export function HabitRow({
  habit,
  todayKey,
  streakDays,
  mode,
}: {
  habit: HabitWithChecks;
  todayKey: string;
  streakDays: number;
  mode: "dashboard" | "manage";
}) {
  const Icon = ICON_MAP[habit.icon];
  const doneToday = habit.checks[todayKey] === "done";

  return (
    <div className="flex items-center gap-2.5 sm:gap-3.5 bg-surface border border-borderSoft rounded-md px-3 sm:px-4 py-2.5 sm:py-3 mb-2">
      <div
        className="rounded-md flex items-center justify-center shrink-0 bg-surface2 border border-borderSoft"
        style={{ color: habit.color, width: 32, height: 32 }}
      >
        <Icon size={15} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-[13px] sm:text-[13.5px] truncate">{habit.name}</div>
        <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 flex-wrap">
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-surface2 text-muted border border-borderSoft">
            {categoryName(habit.category)}
          </span>
          <span className="hidden sm:inline text-[11px] text-muted">
            Meta: {habit.weeklyGoal}/sem · {habit.priority}
          </span>
          {habit.reminders.length > 0 && (
            <span className="flex items-center gap-1 text-[10.5px] text-muted">
              <Bell size={10} className="text-accentText" />
              {habit.reminders.join(", ")}
            </span>
          )}
        </div>
      </div>
      <div className="hidden sm:flex items-center gap-1 font-mono text-[12px] text-muted shrink-0">
        <Activity size={12} className="text-accentText" />
        {streakDays}d
      </div>
      {mode === "dashboard" ? (
        <TodayToggle habitId={habit.id} date={todayKey} done={doneToday} />
      ) : (
        <HabitRowActions habit={habit} />
      )}
    </div>
  );
}
