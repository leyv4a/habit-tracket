import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { FinanceCalendar } from "@/components/finance/finance-calendar";
import { getCalendarMonth } from "@/lib/calendar";

export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: { year?: string; month?: string };
}) {
  const now = new Date();
  const year = searchParams.year ? Number(searchParams.year) : now.getFullYear();
  const month = searchParams.month ? Number(searchParams.month) : now.getMonth() + 1;
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const days = await getCalendarMonth(monthKey);

  return (
    <>
      <FinanceTopbar title="Calendario" subtitle="Ingresos, gastos y jornadas por día" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6 max-w-lg mx-auto">
        <FinanceCalendar year={year} month={month} days={days} />
      </div>
    </>
  );
}
