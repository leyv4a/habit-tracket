import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { NewDebtButton } from "@/components/finance/new-debt-button";
import { DebtCard } from "@/components/finance/debt-card";
import { listDebts } from "@/lib/debts";

export default async function DeudasPage() {
  const debts = await listDebts();

  return (
    <>
      <FinanceTopbar title="Deudas" subtitle="Saldos, pagos y progreso" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="flex justify-end mb-4">
          <NewDebtButton />
        </div>
        {debts.length === 0 ? (
          <div className="text-center py-10 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            No tienes deudas registradas.
          </div>
        ) : (
          debts.map((d) => <DebtCard key={d.id} debt={d} />)
        )}
      </div>
    </>
  );
}
