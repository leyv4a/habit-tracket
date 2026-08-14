import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { NewSavingsGoalButton } from "@/components/finance/new-savings-goal-button";
import { SavingsGoalCard } from "@/components/finance/savings-goal-card";
import { listSavingsGoals } from "@/lib/savings";

export default async function AhorrosPage() {
  const goals = await listSavingsGoals();

  return (
    <>
      <FinanceTopbar title="Ahorros" subtitle="Metas y proyección" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="flex justify-end mb-4">
          <NewSavingsGoalButton />
        </div>
        {goals.length === 0 ? (
          <div className="text-center py-10 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            Aún no tienes metas de ahorro.
          </div>
        ) : (
          goals.map((g) => <SavingsGoalCard key={g.id} goal={g} />)
        )}
      </div>
    </>
  );
}
