import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { NewCreditCardButton } from "@/components/finance/new-credit-card-button";
import { CreditCardCard } from "@/components/finance/credit-card-card";
import { listCreditCards } from "@/lib/credit-cards";

export default async function TarjetasPage() {
  const cards = await listCreditCards();

  return (
    <>
      <FinanceTopbar title="Tarjetas de crédito" subtitle="Uso, corte y fecha de pago" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="flex justify-end mb-4">
          <NewCreditCardButton />
        </div>
        {cards.length === 0 ? (
          <div className="text-center py-10 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            No tienes tarjetas registradas.
          </div>
        ) : (
          cards.map((c) => <CreditCardCard key={c.id} card={c} />)
        )}
      </div>
    </>
  );
}
