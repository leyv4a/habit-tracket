"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import clsx from "clsx";
import { Budget, FinCategory } from "@/lib/finance-types";
import { formatCurrency } from "@/lib/finance-format";
import { deleteBudgetAction } from "@/app/actions/budgets";

const STATUS_STYLE = {
  normal: "text-success",
  cerca: "text-warning",
  excedido: "text-danger",
} as const;

const STATUS_LABEL = {
  normal: "Normal",
  cerca: "Cerca del límite",
  excedido: "Excedido",
} as const;

export function BudgetCard({
  budget,
  category,
  spent,
}: {
  budget: Budget;
  category?: FinCategory;
  spent: number;
}) {
  const [pending, startTransition] = useTransition();
  const pct = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;
  const status = pct >= 100 ? "excedido" : pct >= 80 ? "cerca" : "normal";
  const available = budget.amount - spent;

  return (
    <div className="bg-surface border border-borderSoft rounded-md px-4 py-3.5 mb-2">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-[13.5px]">
          {category?.name ?? "Presupuesto mensual general"}
        </span>
        <button
          disabled={pending}
          onClick={() => startTransition(() => deleteBudgetAction(budget.id))}
          className="p-1 rounded-md text-faint hover:bg-danger/10 hover:text-danger disabled:opacity-50"
        >
          <Trash2 size={13} />
        </button>
      </div>
      <div className="flex items-center justify-between text-[12px] mb-1.5">
        <span className="text-muted">
          {formatCurrency(spent)} de {formatCurrency(budget.amount)}
        </span>
        <span className={clsx("font-semibold", STATUS_STYLE[status])}>{STATUS_LABEL[status]}</span>
      </div>
      <div className="h-1.5 rounded bg-surface3 overflow-hidden">
        <div
          className={clsx(
            "h-full rounded",
            status === "excedido" ? "bg-danger" : status === "cerca" ? "bg-warning" : "bg-success"
          )}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
      <div className="text-[11px] text-muted mt-1.5">
        {available >= 0 ? `${formatCurrency(available)} disponible` : `${formatCurrency(-available)} por encima`}
      </div>
    </div>
  );
}
