"use client";

import { useTransition } from "react";
import { X, Flag } from "lucide-react";

export function FinishSessionModal({
  sessionId,
  onSubmit,
  onClose,
}: {
  sessionId: string;
  onSubmit: (
    sessionId: string,
    input: { odometerEnd?: number | null; cashIncome: number; cardIncome: number; transferIncome: number; otherIncome: number }
  ) => Promise<unknown>;
  onClose: () => void;
}) {
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    const odometerEndRaw = formData.get("odometerEnd");
    startTransition(async () => {
      await onSubmit(sessionId, {
        odometerEnd: odometerEndRaw ? Number(odometerEndRaw) : null,
        cashIncome: Number(formData.get("cashIncome") ?? 0),
        cardIncome: Number(formData.get("cardIncome") ?? 0),
        transferIncome: Number(formData.get("transferIncome") ?? 0),
        otherIncome: Number(formData.get("otherIncome") ?? 0),
      });
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-surface border border-border rounded-t-lg sm:rounded-lg w-full sm:max-w-md max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-[18px] py-4 border-b border-borderSoft">
          <h3 className="text-[15.5px] font-bold">Finalizar jornada</h3>
          <button onClick={onClose} className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text">
            <X size={16} />
          </button>
        </div>

        <form action={handleSubmit} className="px-[18px] py-4 flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Odómetro final (opcional)</label>
            <input type="number" name="odometerEnd" step="0.1" className="input" autoFocus />
          </div>

          <p className="text-[11.5px] font-semibold text-muted -mb-1.5">Ingresos de la jornada</p>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] text-muted">Efectivo</label>
              <input type="number" name="cashIncome" step="0.01" defaultValue={0} className="input" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] text-muted">Tarjeta</label>
              <input type="number" name="cardIncome" step="0.01" defaultValue={0} className="input" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] text-muted">Transferencia</label>
              <input type="number" name="transferIncome" step="0.01" defaultValue={0} className="input" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] text-muted">Otros</label>
              <input type="number" name="otherIncome" step="0.01" defaultValue={0} className="input" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 -mx-[18px] -mb-4 px-[18px] py-3.5 border-t border-borderSoft">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md border border-border text-[13px] font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={pending}
              className="px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Flag size={13} />
              {pending ? "Finalizando…" : "Finalizar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
