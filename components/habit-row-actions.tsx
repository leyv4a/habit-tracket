"use client";

import { useState, useTransition } from "react";
import { Pencil, Copy, Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { HabitWithChecks } from "@/lib/types";
import {
  deleteHabitAction,
  duplicateHabitAction,
  toggleArchiveAction,
} from "@/app/actions/habits";
import { HabitModal } from "./habit-modal";

export function HabitRowActions({ habit }: { habit: HabitWithChecks }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-0.5 shrink-0">
      <button
        title="Editar"
        onClick={() => setEditing(true)}
        className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text"
      >
        <Pencil size={14} />
      </button>
      <button
        title="Duplicar"
        disabled={pending}
        onClick={() => startTransition(() => duplicateHabitAction(habit.id))}
        className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text disabled:opacity-50"
      >
        <Copy size={14} />
      </button>
      <button
        title={habit.active ? "Archivar" : "Reactivar"}
        disabled={pending}
        onClick={() =>
          startTransition(() => toggleArchiveAction(habit.id, !habit.active))
        }
        className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text disabled:opacity-50"
      >
        {habit.active ? <Archive size={14} /> : <ArchiveRestore size={14} />}
      </button>
      <button
        title="Eliminar"
        disabled={pending}
        onClick={() => {
          if (confirm(`¿Eliminar "${habit.name}"? Esta acción no se puede deshacer.`)) {
            startTransition(() => deleteHabitAction(habit.id));
          }
        }}
        className="p-1.5 rounded-md text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-50"
      >
        <Trash2 size={14} />
      </button>

      {editing && <HabitModal habit={habit} onClose={() => setEditing(false)} />}
    </div>
  );
}
