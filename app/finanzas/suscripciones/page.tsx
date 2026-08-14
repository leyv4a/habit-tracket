import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { NewSubscriptionButton } from "@/components/finance/new-subscription-button";
import { SubscriptionRow } from "@/components/finance/subscription-row";
import { StatCard } from "@/components/stat-card";
import { listSubscriptions, monthlySubscriptionsCost } from "@/lib/subscriptions";
import { formatCurrency } from "@/lib/finance-format";

export default async function SuscripcionesPage() {
  const subs = await listSubscriptions();
  const monthly = monthlySubscriptionsCost(subs);

  return (
    <>
      <FinanceTopbar title="Suscripciones" subtitle="Gastos recurrentes" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="grid grid-cols-2 gap-3 mb-5">
          <StatCard label="Gasto mensual" value={formatCurrency(monthly)} foot="Suscripciones activas" />
          <StatCard label="Gasto anual proyectado" value={formatCurrency(monthly * 12)} foot="Si nada cambia" accent />
        </div>
        <div className="flex justify-end mb-4">
          <NewSubscriptionButton />
        </div>
        {subs.length === 0 ? (
          <div className="text-center py-10 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            No tienes suscripciones registradas.
          </div>
        ) : (
          subs.map((s) => <SubscriptionRow key={s.id} sub={s} />)
        )}
      </div>
    </>
  );
}
