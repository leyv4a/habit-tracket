import { ICON_MAP } from "@/lib/icons";
import { categoryName } from "@/lib/categories";
import { HabitWithChecks } from "@/lib/types";
import { Activity } from "lucide-react";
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
    <div className="flex items-center gap-3.5 bg-surface border border-borderSoft rounded-md px-4 py-3 mb-2">
      <div
        className="w-8.5 h-8.5 rounded-md flex items-center justify-center shrink-0 bg-surface2 border border-borderSoft"
        style={{ color: habit.color, width: 34, height: 34 }}
      >
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-[13.5px]">{habit.name}</div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-surface2 text-muted border border-borderSoft">
            {categoryName(habit.category)}
          </span>
          <span className="text-[11px] text-muted">
            Meta: {habit.weeklyGoal}/sem · {habit.priority}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1 font-mono text-[12px] text-muted shrink-0">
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
