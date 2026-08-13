import { Wallet, Landmark, CreditCard, PiggyBank, TrendingUp, Banknote } from "lucide-react";
import { Account } from "@/lib/finance-types";
import { formatCurrency } from "@/lib/finance-format";
import { AccountActions } from "./account-actions";

const TYPE_ICON: Record<string, typeof Wallet> = {
  efectivo: Banknote,
  bancaria: Landmark,
  debito: CreditCard,
  credito: CreditCard,
  ahorros: PiggyBank,
  inversiones: TrendingUp,
  otra: Wallet,
};

const TYPE_LABEL: Record<string, string> = {
  efectivo: "Efectivo",
  bancaria: "Cuenta bancaria",
  debito: "Débito",
  credito: "Crédito",
  ahorros: "Ahorros",
  inversiones: "Inversiones",
  otra: "Otra",
};

export function AccountCard({ account }: { account: Account }) {
  const Icon = TYPE_ICON[account.type] ?? Wallet;
  return (
    <div className="flex items-center gap-3 bg-surface border border-borderSoft rounded-md px-4 py-3.5 mb-2">
      <div
        className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 bg-surface2 border border-borderSoft"
        style={{ color: account.color }}
      >
        <Icon size={17} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-[13.5px] truncate">{account.name}</div>
        <div className="text-[11px] text-muted">{TYPE_LABEL[account.type]}</div>
      </div>
      <div className="text-right shrink-0">
        <div className="font-mono text-[15px] font-semibold">
          {formatCurrency(account.balance)}
        </div>
      </div>
      <AccountActions account={account} />
    </div>
  );
}
