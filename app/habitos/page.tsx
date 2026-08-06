import { Topbar } from "@/components/topbar";
import { HabitRow } from "@/components/habit-row";
import { NewHabitButton } from "@/components/new-habit-button";
import { getHabitsWithChecks } from "@/lib/habits";
import { todayKey, todayIndex, weekKeys } from "@/lib/stats";

export default async function HabitsPage() {
  const keys = weekKeys();
  const today = todayKey();
  const idx = todayIndex();
  const all = await getHabitsWithChecks(keys, false);
  const active = all.filter((h) => h.active);
  const archived = all.filter((h) => !h.active);

  function streakForHabit(habit: (typeof all)[number]) {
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
        title="Hábitos"
        subtitle="Gestiona tus hábitos activos"
        action={<NewHabitButton />}
      />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[14.5px] font-bold">Activos ({active.length})</h3>
        </div>
        {active.length ? (
          active.map((h) => (
            <HabitRow
              key={h.id}
              habit={h}
              todayKey={today}
              streakDays={streakForHabit(h)}
              mode="manage"
            />
          ))
        ) : (
          <EmptyState msg='Aún no has creado ningún hábito. Empieza con el botón "Nuevo hábito".' />
        )}

        {archived.length > 0 && (
          <>
            <div className="flex items-center justify-between mt-8 mb-3">
              <h3 className="text-[14.5px] font-bold">Archivados ({archived.length})</h3>
            </div>
            {archived.map((h) => (
              <HabitRow
                key={h.id}
                habit={h}
                todayKey={today}
                streakDays={streakForHabit(h)}
                mode="manage"
              />
            ))}
          </>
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
