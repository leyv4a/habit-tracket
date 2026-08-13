"use client";

import Link from "next/link";
import { useTransition } from "react";
import { ChevronLeft, Lock } from "lucide-react";
import { logoutFinanceAction } from "@/app/actions/finance-auth";

export function FinanceTopbar({ title, subtitle }: { title: string; subtitle: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex items-center justify-between gap-3 px-4 sm:px-7 py-4 sm:py-5 border-b border-borderSoft">
      <div className="flex items-center gap-2 min-w-0">
        <Link
          href="/"
          className="p-1.5 -ml-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text shrink-0"
          aria-label="Volver a Hábito"
        >
          <ChevronLeft size={18} />
        </Link>
        <div className="min-w-0">
          <div className="text-[17px] sm:text-[19px] font-bold tracking-tight truncate">
            {title}
          </div>
          <div className="text-[11.5px] sm:text-[12.5px] text-muted mt-0.5 truncate">
            {subtitle}
          </div>
        </div>
      </div>
      <button
        disabled={pending}
        onClick={() => startTransition(() => logoutFinanceAction())}
        className="p-2 rounded-md text-muted hover:bg-surface2 hover:text-text shrink-0 disabled:opacity-50"
        aria-label="Bloquear Finanzas"
        title="Bloquear"
      >
        <Lock size={16} />
      </button>
    </div>
  );
}
