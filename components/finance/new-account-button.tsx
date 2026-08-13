"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AccountModal } from "./account-modal";

export function NewAccountButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold"
      >
        <Plus size={14} strokeWidth={2.4} />
        <span>Nueva cuenta</span>
      </button>
      {open && <AccountModal onClose={() => setOpen(false)} />}
    </>
  );
}
