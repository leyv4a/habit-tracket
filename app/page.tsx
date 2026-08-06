import { Topbar } from "@/components/topbar";
import { StatCard } from "@/components/stat-card";
import { HabitRow } from "@/components/habit-row";
import { NewHabitButton } from "@/components/new-habit-button";
import { WeeklyLineChart } from "@/components/charts/weekly-line-chart";
import { HabitBarChart } from "@/components/charts/habit-bar-chart";
import { getHabitsWithChecks } from "@/lib/habits";
import { DAY_LABELS, dashboardStats, todayKey, todayIndex, weekKeys } from "@/lib/stats";

export default async function DashboardPage() {
  const keys = weekKeys();
  const habits = await getHabitsWithChecks(keys);
  const stats = dashboardStats(habits);
  const today = todayKey();
  const idx = todayIndex();

  const lineData = keys.map((k, i) => {
    const total = habits.length || 1;
    const sum = habits.reduce(
      (acc, h) => acc + (h.checks[k] === "done" ? 1 : h.checks[k] === "partial" ? 0.5 : 0),
      0
    );
    return { day: DAY_LABELS[i], pct: Math.round((sum / total) * 100) };
  });

  const barData = habits.map((h) => ({
    name: h.name.length > 14 ? h.name.slice(0, 14) + "…" : h.name,
    days: keys.reduce(
      (acc, k) => acc + (h.checks[k] === "done" ? 1 : h.checks[k] === "partial" ? 0.5 : 0),
      0
    ),
    color: h.color,
  }));

  function streakForHabit(habit: (typeof habits)[number]) {
    let count = 0;
    for (let i = idx; i >= 0; i--) {
      if (habit.checks[keys[i]] === "done") count++;
      else break;
    }
    return count;
  }

  return (
    <>
      <Topbar
        title="Panel"
        subtitle="Resumen de tu progreso"
        action={<NewHabitButton />}
      />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3">
          <StatCard label="Total de hábitos" value={stats.total} foot="Activos actualmente" />
          <StatCard
            label="Completados hoy"
            value={stats.completedToday}
            foot={`de ${stats.total} hábitos`}
          />
          <StatCard label="Pendientes hoy" value={stats.pendingToday} foot="Por marcar" />
          <StatCard
            label="Cumplimiento semanal"
            value={`${stats.weeklyCompliance}%`}
            foot="Semana en curso"
            accent
            bar={stats.weeklyCompliance}
          />
          <StatCard
            label="Racha actual"
            value={stats.currentStreak}
            foot="Días perfectos seguidos"
            accent
          />
          <StatCard label="Mejor racha" value={stats.bestStreak} foot="Esta semana" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-3 my-6">
          <div className="bg-surface border border-borderSoft rounded-lg p-[18px] shadow-sm">
            <h4 className="text-[12.5px] font-semibold mb-3.5">
              Cumplimiento diario — semana en curso
            </h4>
            <WeeklyLineChart data={lineData} />
          </div>
          <div className="bg-surface border border-borderSoft rounded-lg p-[18px] shadow-sm">
            <h4 className="text-[12.5px] font-semibold mb-3.5">
              Días completados por hábito
            </h4>
            <HabitBarChart data={barData} />
          </div>
        </div>

        <div className="flex items-center justify-between mt-7 mb-3">
          <h3 className="text-[14.5px] font-bold">Hábitos de hoy</h3>
        </div>
        {habits.length ? (
          habits.map((h) => (
            <HabitRow
              key={h.id}
              habit={h}
              todayKey={today}
              streakDays={streakForHabit(h)}
              mode="dashboard"
            />
          ))
        ) : (
          <EmptyState msg="No tienes hábitos activos todavía." />
        )}
      </div>
    </>
  );
}

function EmptyState({ msg }: { msg: string }) {
  return (
    <div className="text-center py-11 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
      {msg}
    </div>
  );
}
