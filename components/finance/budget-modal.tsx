"use client";

import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { FinCategory } from "@/lib/finance-types";
import { createBudgetAction } from "@/app/actions/budgets";

export function BudgetModal({
  categories,
  onClose,
}: {
  categories: FinCategory[];
  onClose: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const expenseCategories = categories.filter((c) => c.kind === "expense");

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createBudgetAction(formData);
        onClose();
      } catch {
        setError("Revisa los campos del formulario.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-surface border border-border rounded-t-lg sm:rounded-lg w-full sm:max-w-md max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-[18px] py-4 border-b border-borderSoft">
          <h3 className="text-[15.5px] font-bold">Nuevo presupuesto</h3>
          <button onClick={onClose} className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text">
            <X size={16} />
          </button>
        </div>
        <form action={handleSubmit} className="px-[18px] py-4 flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Categoría</label>
            <select name="categoryId" className="input">
              <option value="">Presupuesto mensual general</option>
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Monto mensual</label>
            <input type="number" name="amount" step="0.01" min="0.01" required placeholder="0.00" className="input font-mono" autoFocus />
          </div>
          {error && <p className="text-[12px] text-danger">{error}</p>}
          <div className="flex justify-end gap-2 pt-2 -mx-[18px] -mb-4 px-[18px] py-3.5 border-t border-borderSoft">
            <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-md border border-border text-[13px] font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={pending} className="px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold disabled:opacity-50">
              {pending ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
