"use client";

import { useTransition } from "react";
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Trash2 } from "lucide-react";
import clsx from "clsx";
import { FIN_ICON_MAP } from "@/lib/finance-categories";
import { formatCurrency } from "@/lib/finance-format";
import { Account, FinCategory, Transaction } from "@/lib/finance-types";
import { deleteTransactionAction } from "@/app/actions/finance";

export function TransactionRow({
  tx,
  category,
  account,
  toAccount,
}: {
  tx: Transaction;
  category?: FinCategory;
  account?: Account;
  toAccount?: Account;
}) {
  const [pending, startTransition] = useTransition();
  const Icon =
    tx.kind === "transfer"
      ? ArrowLeftRight
      : category
      ? FIN_ICON_MAP[category.icon] ?? ArrowUpRight
      : ArrowUpRight;

  const amountColor =
    tx.kind === "income" ? "text-success" : tx.kind === "expense" ? "text-text" : "text-muted";
  const sign = tx.kind === "income" ? "+" : tx.kind === "expense" ? "−" : "";

  return (
    <div className="flex items-center gap-3 bg-surface border border-borderSoft rounded-md px-3.5 py-3 mb-2">
      <div
        className="w-9 h-9 rounded-md flex items-center justify-center shrink-0 bg-surface2 border border-borderSoft"
        style={{ color: category?.color ?? "#6B6B68" }}
      >
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-[13px] truncate">
          {tx.description || category?.name || (tx.kind === "transfer" ? "Transferencia" : "Movimiento")}
        </div>
        <div className="text-[11px] text-muted truncate">
          {tx.kind === "transfer"
            ? `${account?.name ?? "?"} → ${toAccount?.name ?? "?"}`
            : `${category?.name ?? ""} · ${account?.name ?? ""}`}
          {" · "}
          {tx.time}
        </div>
      </div>
      <div className={clsx("font-mono text-[13.5px] font-semibold shrink-0", amountColor)}>
        {sign}
        {formatCurrency(tx.amount)}
      </div>
      <button
        disabled={pending}
        onClick={() => startTransition(() => deleteTransactionAction(tx.id))}
        className="p-1.5 rounded-md text-faint hover:bg-danger/10 hover:text-danger disabled:opacity-50 shrink-0"
        title="Eliminar"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}
