"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { FIN_ICON_MAP } from "@/lib/finance-categories";
import { FinCategory } from "@/lib/finance-types";
import { deleteFinCategoryAction } from "@/app/actions/fin-categories";
import { CategoryModal } from "./category-modal";

export function CategoryRow({ category }: { category: FinCategory }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const Icon = FIN_ICON_MAP[category.icon] ?? FIN_ICON_MAP.other;

  return (
    <div className="flex items-center gap-3 bg-surface border border-borderSoft rounded-md px-4 py-3 mb-2">
      <div
        className="w-9 h-9 rounded-md flex items-center justify-center shrink-0 bg-surface2 border border-borderSoft"
        style={{ color: category.color }}
      >
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-[13.5px]">{category.name}</div>
        <div className="text-[11px] text-muted">
          {category.kind === "income" ? "Ingreso" : "Gasto"}
          {category.isDefault && " · predeterminada"}
        </div>
      </div>
      <button onClick={() => setEditing(true)} className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text">
        <Pencil size={14} />
      </button>
      <button
        disabled={pending}
        onClick={() => {
          if (confirm(`¿Eliminar la categoría "${category.name}"? Los movimientos ya registrados no se borran.`)) {
            startTransition(() => deleteFinCategoryAction(category.id));
          }
        }}
        className="p-1.5 rounded-md text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-50"
      >
        <Trash2 size={14} />
      </button>
      {editing && <CategoryModal category={category} onClose={() => setEditing(false)} />}
    </div>
  );
}
