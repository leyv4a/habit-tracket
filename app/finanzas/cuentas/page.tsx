import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { NewAccountButton } from "@/components/finance/new-account-button";
import { AccountCard } from "@/components/finance/account-card";
import { listAccounts } from "@/lib/accounts";

export default async function CuentasPage() {
  const accounts = await listAccounts();

  return (
    <>
      <FinanceTopbar title="Cuentas" subtitle="Efectivo, bancos, tarjetas y más" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="flex justify-end mb-4">
          <NewAccountButton />
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-10 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            Aún no tienes cuentas registradas.
          </div>
        ) : (
          accounts.map((a) => <AccountCard key={a.id} account={a} />)
        )}
      </div>
    </>
  );
}
