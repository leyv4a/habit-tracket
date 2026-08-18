"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { CategoryModal } from "./category-modal";

export function NewCategoryButton({ defaultKind }: { defaultKind: "income" | "expense" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-[12px] font-semibold text-muted hover:text-text hover:bg-surface2"
      >
        <Plus size={13} strokeWidth={2.4} />
        Nueva
      </button>
      {open && <CategoryModal defaultKind={defaultKind} onClose={() => setOpen(false)} />}
    </>
  );
}
