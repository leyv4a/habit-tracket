"use client";

import { useMemo, useState, useTransition } from "react";
import { X } from "lucide-react";
import clsx from "clsx";
import { FIN_ICON_MAP } from "@/lib/finance-categories";
import { Account, FinCategory, TxKind } from "@/lib/finance-types";
import { createTransactionAction } from "@/app/actions/finance";

const TABS: { kind: TxKind; label: string }[] = [
  { kind: "income", label: "Ingreso" },
  { kind: "expense", label: "Gasto" },
  { kind: "transfer", label: "Transferencia" },
];

export function TransactionModal({
  accounts,
  categories,
  onClose,
}: {
  accounts: Account[];
  categories: FinCategory[];
  onClose: () => void;
}) {
  const [kind, setKind] = useState<TxKind>("expense");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const kindCategories = useMemo(
    () => categories.filter((c) => c.kind === (kind === "income" ? "income" : "expense")),
    [categories, kind]
  );

  function handleSubmit(formData: FormData) {
    formData.set("kind", kind);
    setError(null);
    startTransition(async () => {
      try {
        await createTransactionAction(formData);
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
          <h3 className="text-[15.5px] font-bold">Registrar movimiento</h3>
          <button onClick={onClose} className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text">
            <X size={16} />
          </button>
        </div>

        <div className="flex gap-1 px-[18px] pt-3.5">
          {TABS.map((t) => (
            <button
              key={t.kind}
              type="button"
              onClick={() => setKind(t.kind)}
              className={clsx(
                "flex-1 py-2 rounded-md text-[12.5px] font-semibold border",
                kind === t.kind
                  ? "bg-ink text-bg border-ink"
                  : "bg-transparent text-muted border-border"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form action={handleSubmit} className="px-[18px] py-4 flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Monto</label>
            <input
              type="number"
              name="amount"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
              className="input text-[20px] font-mono"
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Descripción</label>
            <input name="description" maxLength={200} placeholder="Opcional" className="input" />
          </div>

          {kind !== "transfer" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted">Categoría</label>
              <div className="flex gap-1.5 flex-wrap">
                {kindCategories.map((c) => {
                  const Icon = FIN_ICON_MAP[c.icon];
                  return (
                    <label key={c.id} className="cursor-pointer">
                      <input type="radio" name="categoryId" value={c.id} className="peer sr-only" />
                      <span
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border text-[11.5px] font-medium text-muted peer-checked:bg-ink peer-checked:text-bg peer-checked:border-ink"
                      >
                        <Icon size={12} />
                        {c.name}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">
              {kind === "transfer" ? "Cuenta origen" : "Cuenta"}
            </label>
            <select name="accountId" required className="input">
              <option value="">Elige una cuenta</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {kind === "transfer" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted">Cuenta destino</label>
              <select name="toAccountId" required className="input">
                <option value="">Elige una cuenta</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {kind !== "transfer" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted">Método de pago</label>
              <input name="paymentMethod" maxLength={40} placeholder="Efectivo, tarjeta…" className="input" />
            </div>
          )}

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
              {pending ? "Guardando…" : "Registrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
