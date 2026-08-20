"use client";

import { useState, useTransition } from "react";
import { Trash2, Plus } from "lucide-react";
import { Debt } from "@/lib/finance-types";
import { formatCurrency } from "@/lib/finance-format";
import { debtProgress } from "@/lib/finance-calc";
import { registerDebtPaymentAction, deleteDebtAction } from "@/app/actions/debts";

export function DebtCard({ debt }: { debt: Debt }) {
  const [pending, startTransition] = useTransition();
  const [paying, setPaying] = useState(false);
  const [amount, setAmount] = useState("");
  const { pctPaid } = debtProgress(debt);

  function submitPayment() {
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    startTransition(async () => {
      await registerDebtPaymentAction(debt.id, val);
      setAmount("");
      setPaying(false);
    });
  }

  return (
    <div className="bg-surface border border-borderSoft rounded-md px-4 py-3.5 mb-2">
      <div className="flex items-center justify-between mb-1">
        <span className="font-semibold text-[13.5px]">{debt.name}</span>
        <button
          disabled={pending}
          onClick={() => startTransition(() => deleteDebtAction(debt.id))}
          className="p-1 rounded-md text-faint hover:bg-danger/10 hover:text-danger disabled:opacity-50"
        >
          <Trash2 size={13} />
        </button>
      </div>
      {debt.creditor && <div className="text-[11px] text-muted mb-2">{debt.creditor}</div>}

      <div className="flex items-center justify-between text-[12px] mb-1.5">
        <span className="text-muted">
          {formatCurrency(debt.currentBalance)} restante de {formatCurrency(debt.originalAmount)}
        </span>
        <span className="font-semibold">{pctPaid}% pagado</span>
      </div>
      <div className="h-1.5 rounded bg-surface3 overflow-hidden">
        <div className="h-full rounded bg-success" style={{ width: `${pctPaid}%` }} />
      </div>

      <div className="flex items-center gap-3 mt-2 text-[11px] text-muted flex-wrap">
        {debt.monthlyPayment != null && <span>{formatCurrency(debt.monthlyPayment)}/mes</span>}
        {debt.interestRate != null && <span>{debt.interestRate}% interés</span>}
        {debt.dueDay != null && <span>Paga el día {debt.dueDay}</span>}
      </div>

      {paying ? (
        <div className="flex gap-2 mt-3">
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Monto del pago"
            className="input flex-1"
            autoFocus
          />
          <button disabled={pending} onClick={submitPayment} className="px-3 rounded-md bg-ink text-bg text-[12.5px] font-semibold disabled:opacity-50">
            Pagar
          </button>
          <button onClick={() => setPaying(false)} className="px-3 rounded-md border border-border text-[12.5px] font-semibold">
            Cancelar
          </button>
        </div>
      ) : (
        debt.currentBalance > 0 && (
          <button onClick={() => setPaying(true)} className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-accentText">
            <Plus size={13} />
            Registrar pago
          </button>
        )
      )}
    </div>
  );
}
