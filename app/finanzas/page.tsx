import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { StatCard } from "@/components/stat-card";
import { listAccounts, totalBalance } from "@/lib/accounts";
import { monthSummary } from "@/lib/transactions";
import {
  currentMonthKey,
  previousMonthKey,
  pctChange,
  formatCurrency,
} from "@/lib/finance-format";

export default async function FinanceDashboardPage() {
  const disponible = await totalBalance();
  const thisMonth = currentMonthKey();
  const lastMonth = previousMonthKey(thisMonth);
  const [current, previous, accounts] = await Promise.all([
    monthSummary(thisMonth),
    monthSummary(lastMonth),
    listAccounts(),
  ]);

  const balanceMes = current.income - current.expense;
  const pctAhorro = current.income > 0 ? Math.round((balanceMes / current.income) * 100) : 0;
  const incomeChange = pctChange(current.income, previous.income);
  const expenseChange = pctChange(current.expense, previous.expense);

  return (
    <>
      <FinanceTopbar title="Finanzas" subtitle="Resumen de tu dinero" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatCard label="Disponible" value={formatCurrency(disponible)} foot="En todas tus cuentas" />
          <StatCard
            label="Ingresos del mes"
            value={formatCurrency(current.income)}
            foot={changeFoot(incomeChange)}
          />
          <StatCard
            label="Gastos del mes"
            value={formatCurrency(current.expense)}
            foot={changeFoot(expenseChange)}
          />
          <StatCard
            label="Balance del mes"
            value={formatCurrency(balanceMes)}
            foot="Ingresos − gastos"
            accent
          />
          <StatCard label="% de ahorro" value={`${pctAhorro}%`} foot="Del ingreso mensual" accent />
          <StatCard label="Cuentas" value={accounts.length} foot="Activas" />
        </div>

        {accounts.length === 0 && (
          <div className="text-center py-10 px-5 mt-6 text-[13px] text-muted border border-dashed border-border rounded-lg">
            Crea tu primera cuenta para empezar a registrar movimientos.
          </div>
        )}
      </div>
    </>
  );
}

function changeFoot(change: number | null): string {
  if (change === null) return "vs mes anterior";
  if (change > 0) return `↑ ${change}% vs mes anterior`;
  if (change < 0) return `↓ ${Math.abs(change)}% vs mes anterior`;
  return "→ sin cambios vs mes anterior";
}
