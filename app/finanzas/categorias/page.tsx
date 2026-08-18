import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { CategoryRow } from "@/components/finance/category-row";
import { NewCategoryButton } from "@/components/finance/new-category-button";
import { listCategories } from "@/lib/transactions";

export default async function CategoriasPage() {
  const categories = await listCategories();
  const expense = categories.filter((c) => c.kind === "expense");
  const income = categories.filter((c) => c.kind === "income");

  return (
    <>
      <FinanceTopbar title="Categorías" subtitle="Personaliza tus categorías de ingreso y gasto" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[14px] font-bold">Gastos ({expense.length})</h3>
          <NewCategoryButton defaultKind="expense" />
        </div>
        {expense.map((c) => (
          <CategoryRow key={c.id} category={c} />
        ))}

        <div className="flex items-center justify-between mt-7 mb-3">
          <h3 className="text-[14px] font-bold">Ingresos ({income.length})</h3>
          <NewCategoryButton defaultKind="income" />
        </div>
        {income.map((c) => (
          <CategoryRow key={c.id} category={c} />
        ))}
      </div>
    </>
  );
}
