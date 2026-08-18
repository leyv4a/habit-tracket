import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { StatCard } from "@/components/stat-card";
import { computeNetWorth, recordNetWorthSnapshot } from "@/lib/networth";
import { formatCurrency } from "@/lib/finance-format";

export default async function PatrimonioPage() {
  const nw = await computeNetWorth();
  await recordNetWorthSnapshot(nw);

  return (
    <>
      <FinanceTopbar title="Patrimonio neto" subtitle="Activos menos deudas" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="bg-surface2 border border-borderSoft rounded-lg p-5 text-center mb-5">
          <div className="text-[11px] uppercase tracking-wide text-faint font-semibold">
            Patrimonio neto
          </div>
          <div className="font-mono text-[30px] font-bold mt-1.5">{formatCurrency(nw.netWorth)}</div>
          <div className="text-[11.5px] text-muted mt-1">
            {formatCurrency(nw.assets)} en activos − {formatCurrency(nw.liabilities)} en deudas
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Cuentas" value={formatCurrency(nw.accountsTotal)} foot="Activo" />
          <StatCard label="Ahorros" value={formatCurrency(nw.savingsTotal)} foot="Activo" />
          <StatCard label="Deudas" value={formatCurrency(nw.debtsTotal)} foot="Pasivo" />
          <StatCard label="Tarjetas de crédito" value={formatCurrency(nw.creditCardsTotal)} foot="Pasivo" />
        </div>

        <p className="text-[11.5px] text-muted mt-5 text-center">
          Ve la evolución de tu patrimonio en Estadísticas — se registra un punto cada día que visitas esta página.
        </p>
      </div>
    </>
  );
}
