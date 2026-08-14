"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { FinCategory } from "@/lib/finance-types";
import { BudgetModal } from "./budget-modal";

export function NewBudgetButton({ categories }: { categories: FinCategory[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold"
      >
        <Plus size={14} strokeWidth={2.4} />
        <span>Nuevo presupuesto</span>
      </button>
      {open && <BudgetModal categories={categories} onClose={() => setOpen(false)} />}
    </>
  );
}
