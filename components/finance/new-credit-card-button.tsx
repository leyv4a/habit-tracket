"use client";

import { useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { createCreditCardAction } from "@/app/actions/credit-cards";

export function NewCreditCardButton() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createCreditCardAction(formData);
        setOpen(false);
      } catch {
        setError("Revisa los campos del formulario.");
      }
    });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold"
      >
        <Plus size={14} strokeWidth={2.4} />
        <span>Nueva tarjeta</span>
      </button>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center z-50"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="bg-surface border border-border rounded-t-lg sm:rounded-lg w-full sm:max-w-md max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-[18px] py-4 border-b border-borderSoft">
              <h3 className="text-[15.5px] font-bold">Nueva tarjeta de crédito</h3>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text">
                <X size={16} />
              </button>
            </div>
            <form action={handleSubmit} className="px-[18px] py-4 flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11.5px] font-semibold text-muted">Nombre</label>
                <input name="name" required maxLength={60} placeholder="Ej. BBVA Oro" className="input" autoFocus />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-semibold text-muted">Límite</label>
                  <input type="number" name="limitAmount" step="0.01" min="0.01" required className="input font-mono" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-semibold text-muted">Saldo actual</label>
                  <input type="number" name="balance" step="0.01" defaultValue={0} className="input font-mono" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-semibold text-muted">Día de corte</label>
                  <input type="number" name="cutDay" min="1" max="31" className="input" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-semibold text-muted">Día de pago</label>
                  <input type="number" name="paymentDay" min="1" max="31" className="input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-semibold text-muted">Pago mínimo (opcional)</label>
                  <input type="number" name="minPayment" step="0.01" className="input" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-semibold text-muted">Pago sin intereses (opcional)</label>
                  <input type="number" name="noInterestPayment" step="0.01" className="input" />
                </div>
              </div>
              {error && <p className="text-[12px] text-danger">{error}</p>}
              <div className="flex justify-end gap-2 pt-2 -mx-[18px] -mb-4 px-[18px] py-3.5 border-t border-borderSoft">
                <button type="button" onClick={() => setOpen(false)} className="px-3.5 py-2 rounded-md border border-border text-[13px] font-semibold">
                  Cancelar
                </button>
                <button type="submit" disabled={pending} className="px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold disabled:opacity-50">
                  {pending ? "Guardando…" : "Guardar tarjeta"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
