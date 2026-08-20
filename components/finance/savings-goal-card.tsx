"use client";

import { useState, useTransition } from "react";
import { Trash2, Plus } from "lucide-react";
import { SavingsGoal } from "@/lib/finance-types";
import { formatCurrency } from "@/lib/finance-format";
import { savingsProjection } from "@/lib/finance-calc";
import { contributeSavingsAction, deleteSavingsGoalAction } from "@/app/actions/savings";

export function SavingsGoalCard({ goal }: { goal: SavingsGoal }) {
  const [pending, startTransition] = useTransition();
  const [contributing, setContributing] = useState(false);
  const [amount, setAmount] = useState("");
  const { remaining, pct, monthsLeft, recommendedMonthly } = savingsProjection(goal);

  function submitContribution() {
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    startTransition(async () => {
      await contributeSavingsAction(goal.id, val);
      setAmount("");
      setContributing(false);
    });
  }

  return (
    <div className="bg-surface border border-borderSoft rounded-md px-4 py-3.5 mb-2">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-[13.5px]">{goal.name}</span>
        <button
          disabled={pending}
          onClick={() => startTransition(() => deleteSavingsGoalAction(goal.id))}
          className="p-1 rounded-md text-faint hover:bg-danger/10 hover:text-danger disabled:opacity-50"
        >
          <Trash2 size={13} />
        </button>
      </div>

      <div className="flex items-center justify-between text-[12px] mb-1.5">
        <span className="text-muted">
          {formatCurrency(goal.currentAmount)} de {formatCurrency(goal.targetAmount)}
        </span>
        <span className="font-semibold">{pct}%</span>
      </div>
      <div className="h-1.5 rounded bg-surface3 overflow-hidden">
        <div className="h-full rounded bg-ink" style={{ width: `${pct}%` }} />
      </div>

      <div className="flex items-center gap-3 mt-2 text-[11px] text-muted flex-wrap">
        <span>{formatCurrency(remaining)} restante</span>
        {recommendedMonthly !== null && (
          <span>{formatCurrency(recommendedMonthly)}/mes recomendado{monthsLeft ? ` (${monthsLeft} meses)` : ""}</span>
        )}
      </div>

      {contributing ? (
        <div className="flex gap-2 mt-3">
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Monto a aportar"
            className="input flex-1"
            autoFocus
          />
          <button
            disabled={pending}
            onClick={submitContribution}
            className="px-3 rounded-md bg-ink text-bg text-[12.5px] font-semibold disabled:opacity-50"
          >
            Aportar
          </button>
          <button
            onClick={() => setContributing(false)}
            className="px-3 rounded-md border border-border text-[12.5px] font-semibold"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          onClick={() => setContributing(true)}
          className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-accentText"
        >
          <Plus size={13} />
          Aportar
        </button>
      )}
    </div>
  );
}
