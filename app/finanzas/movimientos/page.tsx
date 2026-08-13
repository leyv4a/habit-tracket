import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { NewTransactionButton } from "@/components/finance/new-transaction-button";
import { TransactionRow } from "@/components/finance/transaction-row";
import { listAccounts } from "@/lib/accounts";
import { listCategories, listRecentTransactions } from "@/lib/transactions";

export default async function MovimientosPage() {
  const [accounts, categories, txs] = await Promise.all([
    listAccounts(),
    listCategories(),
    listRecentTransactions(50),
  ]);
  const accountById = Object.fromEntries(accounts.map((a) => [a.id, a]));
  const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));

  return (
    <>
      <FinanceTopbar title="Movimientos" subtitle="Ingresos, gastos y transferencias" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="flex justify-end mb-4">
          <NewTransactionButton accounts={accounts} categories={categories} />
        </div>

        {txs.length === 0 ? (
          <div className="text-center py-10 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
            {accounts.length === 0
              ? "Crea primero una cuenta en la pestaña Cuentas."
              : "Aún no registras movimientos."}
          </div>
        ) : (
          txs.map((tx) => (
            <TransactionRow
              key={tx.id}
              tx={tx}
              category={tx.categoryId ? categoryById[tx.categoryId] : undefined}
              account={accountById[tx.accountId]}
              toAccount={tx.toAccountId ? accountById[tx.toAccountId] : undefined}
            />
          ))
        )}
      </div>
    </>
  );
}
