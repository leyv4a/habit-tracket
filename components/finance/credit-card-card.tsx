"use client";

import { useState, useTransition } from "react";
import { Trash2, Plus, AlertCircle } from "lucide-react";
import clsx from "clsx";
import { CreditCard as CreditCardType } from "@/lib/finance-types";
import { formatCurrency } from "@/lib/finance-format";
import { daysUntilPayment } from "@/lib/finance-calc";
import { registerCardPaymentAction, deleteCreditCardAction } from "@/app/actions/credit-cards";

export function CreditCardCard({ card }: { card: CreditCardType }) {
  const [pending, startTransition] = useTransition();
  const [paying, setPaying] = useState(false);
  const [amount, setAmount] = useState("");
  const pctUsed = card.limitAmount > 0 ? Math.round((card.balance / card.limitAmount) * 100) : 0;
  const available = card.limitAmount - card.balance;
  const daysLeft = daysUntilPayment(card.paymentDay);
  const paymentSoon = daysLeft !== null && daysLeft <= 5;

  function submitPayment() {
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    startTransition(async () => {
      await registerCardPaymentAction(card.id, val);
      setAmount("");
      setPaying(false);
    });
  }

  return (
    <div className="bg-surface border border-borderSoft rounded-md px-4 py-3.5 mb-2">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-[13.5px]">{card.name}</span>
        <button
          disabled={pending}
          onClick={() => startTransition(() => deleteCreditCardAction(card.id))}
          className="p-1 rounded-md text-faint hover:bg-danger/10 hover:text-danger disabled:opacity-50"
        >
          <Trash2 size={13} />
        </button>
      </div>

      <div className="flex items-center justify-between text-[12px] mb-1.5">
        <span className="text-muted">
          {formatCurrency(card.balance)} usado de {formatCurrency(card.limitAmount)}
        </span>
        <span className="font-semibold">{pctUsed}%</span>
      </div>
      <div className="h-1.5 rounded bg-surface3 overflow-hidden">
        <div
          className={clsx("h-full rounded", pctUsed >= 90 ? "bg-danger" : pctUsed >= 70 ? "bg-warning" : "bg-ink")}
          style={{ width: `${Math.min(100, pctUsed)}%` }}
        />
      </div>

      <div className="flex items-center gap-3 mt-2 text-[11px] text-muted flex-wrap">
        <span>{formatCurrency(available)} disponible</span>
        {card.cutDay != null && <span>Corte día {card.cutDay}</span>}
        {card.paymentDay != null && <span>Paga día {card.paymentDay}</span>}
      </div>

      {paymentSoon && (
        <div className="flex items-center gap-1.5 mt-2 text-[11.5px] font-medium text-warning">
          <AlertCircle size={13} />
          Pago en {daysLeft} {daysLeft === 1 ? "día" : "días"}
        </div>
      )}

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
        card.balance > 0 && (
          <button onClick={() => setPaying(true)} className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-accentText">
            <Plus size={13} />
            Registrar pago
          </button>
        )
      )}
    </div>
  );
}
