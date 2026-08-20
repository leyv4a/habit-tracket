"use client";

import { useMemo, useState, useTransition } from "react";
import { X } from "lucide-react";
import clsx from "clsx";
import { WORK_EXPENSE_CATEGORIES, FIN_ICON_MAP } from "@/lib/finance-categories";
import { WorkExpenseCategory } from "@/lib/finance-types";

export function WorkExpenseModal({
  sessionId,
  onSubmit,
  onClose,
}: {
  sessionId: string;
  onSubmit: (
    sessionId: string,
    input: {
      category: WorkExpenseCategory;
      amount?: number;
      paymentMethod?: string;
      description?: string;
      odometer?: number | null;
      liters?: number | null;
      pricePerLiter?: number | null;
      gasStation?: string | null;
    }
  ) => Promise<unknown>;
  onClose: () => void;
}) {
  const [category, setCategory] = useState("gasolina");
  const [liters, setLiters] = useState("");
  const [pricePerLiter, setPricePerLiter] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const isGasolina = category === "gasolina";
  const autoTotal = useMemo(() => {
    const l = parseFloat(liters);
    const p = parseFloat(pricePerLiter);
    return l > 0 && p > 0 ? (l * p).toFixed(2) : "";
  }, [liters, pricePerLiter]);

  function handleSubmit(formData: FormData) {
    setError(null);
    const amountRaw = formData.get("amount");
    const litersRaw = formData.get("liters");
    const priceRaw = formData.get("pricePerLiter");
    const odometerRaw = formData.get("odometer");

    if (category !== "gasolina" && (!amountRaw || Number(amountRaw) <= 0)) {
      setError("El monto debe ser mayor a 0.");
      return;
    }
    if (category === "gasolina" && !amountRaw && !(litersRaw && priceRaw)) {
      setError("Ingresa el total, o litros y precio por litro.");
      return;
    }

    startTransition(async () => {
      try {
        await onSubmit(sessionId, {
          category: category as WorkExpenseCategory,
          amount: amountRaw ? Number(amountRaw) : undefined,
          paymentMethod: String(formData.get("paymentMethod") ?? ""),
          description: String(formData.get("description") ?? ""),
          odometer: odometerRaw ? Number(odometerRaw) : null,
          liters: litersRaw ? Number(litersRaw) : null,
          pricePerLiter: priceRaw ? Number(priceRaw) : null,
          gasStation: category === "gasolina" ? String(formData.get("gasStation") ?? "") : null,
        });
        onClose();
      } catch {
        setError("No se pudo guardar. Se reintentará automáticamente.");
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
          <h3 className="text-[15.5px] font-bold">Registrar gasto</h3>
          <button onClick={onClose} className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text">
            <X size={16} />
          </button>
        </div>

        <div className="flex gap-1.5 flex-wrap px-[18px] pt-3.5">
          {WORK_EXPENSE_CATEGORIES.map((c) => {
            const Icon = FIN_ICON_MAP[c.icon];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={clsx(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11.5px] font-medium",
                  category === c.id
                    ? "bg-ink text-bg border-ink"
                    : "bg-transparent text-muted border-border"
                )}
              >
                <Icon size={12} />
                {c.name}
              </button>
            );
          })}
        </div>

        <form action={handleSubmit} className="px-[18px] py-4 flex flex-col gap-3.5">
          {isGasolina ? (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-semibold text-muted">Litros</label>
                  <input
                    type="number"
                    name="liters"
                    step="0.01"
                    value={liters}
                    onChange={(e) => setLiters(e.target.value)}
                    className="input"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-semibold text-muted">Precio por litro</label>
                  <input
                    type="number"
                    name="pricePerLiter"
                    step="0.01"
                    value={pricePerLiter}
                    onChange={(e) => setPricePerLiter(e.target.value)}
                    className="input"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11.5px] font-semibold text-muted">
                  Total {autoTotal && "(calculado)"}
                </label>
                <input
                  type="number"
                  name="amount"
                  step="0.01"
                  defaultValue={autoTotal}
                  key={autoTotal}
                  placeholder={autoTotal || "0.00"}
                  className="input font-mono"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11.5px] font-semibold text-muted">Gasolinera (opcional)</label>
                <input name="gasStation" maxLength={80} className="input" />
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted">Monto</label>
              <input
                type="number"
                name="amount"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                className="input text-[18px] font-mono"
                autoFocus
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Odómetro (opcional)</label>
            <input type="number" name="odometer" step="0.1" className="input" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Método de pago</label>
            <input name="paymentMethod" maxLength={40} placeholder="Efectivo, tarjeta…" className="input" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Descripción (opcional)</label>
            <input name="description" maxLength={200} className="input" />
          </div>

          {error && <p className="text-[12px] text-danger">{error}</p>}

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
              className="px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold disabled:opacity-50"
            >
              {pending ? "Guardando…" : "Registrar gasto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
