"use client";

import { useState, useTransition } from "react";
import { X } from "lucide-react";
import clsx from "clsx";
import { ACCOUNT_TYPES } from "@/lib/finance-categories";
import { Account } from "@/lib/finance-types";
import { createAccountAction, updateAccountAction } from "@/app/actions/finance";

const SWATCHES = ["#0A0A0A", "#3D5A80", "#3E7A5C", "#A97A21", "#B0453E", "#6B6B68"];

export function AccountModal({
  account,
  onClose,
}: {
  account?: Account;
  onClose: () => void;
}) {
  const isEdit = !!account;
  const [color, setColor] = useState(account?.color ?? SWATCHES[1]);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    formData.set("color", color);
    formData.set("icon", "wallet");
    setError(null);
    startTransition(async () => {
      try {
        if (isEdit) await updateAccountAction(account!.id, formData);
        else await createAccountAction(formData);
        onClose();
      } catch {
        setError("Revisa los campos del formulario.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-5"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-surface border border-border rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-[18px] py-4 border-b border-borderSoft">
          <h3 className="text-[15.5px] font-bold">{isEdit ? "Editar cuenta" : "Nueva cuenta"}</h3>
          <button onClick={onClose} className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text">
            <X size={16} />
          </button>
        </div>

        <form action={handleSubmit} className="px-[18px] py-4 flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Nombre</label>
            <input
              name="name"
              defaultValue={account?.name}
              required
              maxLength={60}
              placeholder="Ej. Cuenta BBVA"
              className="input"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Tipo</label>
            <select name="type" defaultValue={account?.type ?? ACCOUNT_TYPES[0].id} className="input">
              {ACCOUNT_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {!isEdit && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted">Saldo inicial</label>
              <input
                type="number"
                name="balance"
                step="0.01"
                defaultValue={0}
                className="input"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Color</label>
            <div className="flex gap-2 flex-wrap">
              {SWATCHES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ background: c }}
                  className={clsx(
                    "w-[22px] h-[22px] rounded-full border-2",
                    color === c ? "border-ink" : "border-transparent"
                  )}
                />
              ))}
            </div>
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
              {pending ? "Guardando…" : "Guardar cuenta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
