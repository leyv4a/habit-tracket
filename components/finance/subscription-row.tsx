"use client";

import { useTransition } from "react";
import { Trash2, Repeat } from "lucide-react";
import clsx from "clsx";
import { Subscription } from "@/lib/finance-types";
import { formatCurrency } from "@/lib/finance-format";
import { toggleSubscriptionAction, deleteSubscriptionAction } from "@/app/actions/subscriptions";

export function SubscriptionRow({ sub }: { sub: Subscription }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3 bg-surface border border-borderSoft rounded-md px-4 py-3 mb-2">
      <div className="w-9 h-9 rounded-md flex items-center justify-center shrink-0 bg-surface2 border border-borderSoft text-muted">
        <Repeat size={15} />
      </div>
      <div className="flex-1 min-w-0">
        <div className={clsx("font-semibold text-[13.5px]", !sub.active && "text-faint line-through")}>
          {sub.name}
        </div>
        <div className="text-[11px] text-muted">Se cobra el día {sub.billingDay}</div>
      </div>
      <div className="font-mono text-[13.5px] font-semibold shrink-0">{formatCurrency(sub.amount)}</div>
      <button
        disabled={pending}
        onClick={() => startTransition(() => toggleSubscriptionAction(sub.id, !sub.active))}
        className="px-2.5 py-1 rounded-md border border-border text-[11px] font-semibold text-muted disabled:opacity-50 shrink-0"
      >
        {sub.active ? "Pausar" : "Reactivar"}
      </button>
      <button
        disabled={pending}
        onClick={() => startTransition(() => deleteSubscriptionAction(sub.id))}
        className="p-1.5 rounded-md text-faint hover:bg-danger/10 hover:text-danger disabled:opacity-50 shrink-0"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}
