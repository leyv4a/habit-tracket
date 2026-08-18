"use client";

import { useState, useTransition } from "react";
import { X } from "lucide-react";
import clsx from "clsx";
import { FIN_ICON_MAP, FIN_ICON_KEYS } from "@/lib/finance-categories";
import { FinCategory } from "@/lib/finance-types";
import { createFinCategoryAction, updateFinCategoryAction } from "@/app/actions/fin-categories";

const SWATCHES = ["#0A0A0A", "#3D5A80", "#3E7A5C", "#A97A21", "#B0453E", "#6B6B68"];

export function CategoryModal({
  category,
  defaultKind,
  onClose,
}: {
  category?: FinCategory;
  defaultKind?: "income" | "expense";
  onClose: () => void;
}) {
  const isEdit = !!category;
  const [icon, setIcon] = useState(category?.icon ?? FIN_ICON_KEYS[0]);
  const [color, setColor] = useState(category?.color ?? SWATCHES[1]);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    formData.set("icon", icon);
    formData.set("color", color);
    setError(null);
    startTransition(async () => {
      try {
        if (isEdit) await updateFinCategoryAction(category!.id, formData);
        else await createFinCategoryAction(formData);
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
          <h3 className="text-[15.5px] font-bold">{isEdit ? "Editar categoría" : "Nueva categoría"}</h3>
          <button onClick={onClose} className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text">
            <X size={16} />
          </button>
        </div>
        <form action={handleSubmit} className="px-[18px] py-4 flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Nombre</label>
            <input name="name" defaultValue={category?.name} required maxLength={40} className="input" autoFocus />
          </div>

          {!isEdit && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted">Tipo</label>
              <select name="kind" defaultValue={defaultKind ?? "expense"} className="input">
                <option value="expense">Gasto</option>
                <option value="income">Ingreso</option>
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Ícono</label>
            <div className="flex gap-1.5 flex-wrap">
              {FIN_ICON_KEYS.map((key) => {
                const Icon = FIN_ICON_MAP[key];
                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setIcon(key)}
                    className={clsx(
                      "w-[30px] h-[30px] rounded-md flex items-center justify-center border-[1.5px] bg-surface2",
                      icon === key ? "border-ink" : "border-transparent"
                    )}
                  >
                    <Icon size={14} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-semibold text-muted">Color</label>
            <div className="flex gap-2 flex-wrap">
              {SWATCHES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ background: c }}
                  className={clsx("w-[22px] h-[22px] rounded-full border-2", color === c ? "border-ink" : "border-transparent")}
                />
              ))}
            </div>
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
