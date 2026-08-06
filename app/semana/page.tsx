import { Topbar } from "@/components/topbar";
import { NewHabitButton } from "@/components/new-habit-button";
import { WeeklyTable } from "@/components/weekly-table";
import { getHabitsWithChecks } from "@/lib/habits";
import { weekKeys } from "@/lib/stats";

export default async function WeekPage() {
  const keys = weekKeys();
  const habits = await getHabitsWithChecks(keys);

  return (
    <>
      <Topbar
        title="Semana"
        subtitle="Marca tu cumplimiento día a día"
        action={<NewHabitButton />}
      />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        {habits.length ? (
          <WeeklyTable habits={habits} keys={keys} />
        ) : (
          <div className="text-center py-11 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            Crea un hábito para ver tu semana.
          </div>
        )}
      </div>
    </>
  );
}
