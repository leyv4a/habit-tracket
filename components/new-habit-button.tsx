"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { HabitModal } from "./habit-modal";

export function NewHabitButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold"
      >
        <Plus size={14} strokeWidth={2.4} />
        <span>Nuevo hábito</span>
      </button>
      {open && <HabitModal onClose={() => setOpen(false)} />}
    </>
  );
}
