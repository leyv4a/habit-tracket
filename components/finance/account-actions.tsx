"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Account } from "@/lib/finance-types";
import { deleteAccountAction } from "@/app/actions/finance";
import { AccountModal } from "./account-modal";

export function AccountActions({ account }: { account: Account }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-0.5 shrink-0">
      <button
        onClick={() => setEditing(true)}
        className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text"
        title="Editar"
      >
        <Pencil size={14} />
      </button>
      <button
        disabled={pending}
        onClick={() => {
          if (confirm(`¿Eliminar la cuenta "${account.name}"? Su historial de movimientos no se borra.`)) {
            startTransition(() => deleteAccountAction(account.id));
          }
        }}
        className="p-1.5 rounded-md text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-50"
        title="Eliminar"
      >
        <Trash2 size={14} />
      </button>
      {editing && <AccountModal account={account} onClose={() => setEditing(false)} />}
    </div>
  );
}
