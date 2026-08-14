import { NewBudgetButton } from "@/components/finance/new-budget-button";
import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { BudgetCard } from "@/components/finance/budget-card";
import { listBudgets, spentForBudget } from "@/lib/budgets";
import { listCategories } from "@/lib/transactions";

export default async function PresupuestosPage() {
  const [budgets, categories] = await Promise.all([listBudgets(), listCategories()]);
  const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const withSpent = await Promise.all(
    budgets.map(async (b) => ({ budget: b, spent: await spentForBudget(b) }))
  );

  return (
    <>
      <FinanceTopbar title="Presupuestos" subtitle="Límites de gasto por categoría" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="flex justify-end mb-4">
          <NewBudgetButton categories={categories} />
        </div>
        {withSpent.length === 0 ? (
          <div className="text-center py-10 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            Aún no tienes presupuestos configurados.
          </div>
        ) : (
          withSpent.map(({ budget, spent }) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              category={budget.categoryId ? categoryById[budget.categoryId] : undefined}
              spent={spent}
            />
          ))
        )}
      </div>
    </>
  );
}
