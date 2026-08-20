"use client";

import { useState } from "react";
import { Plus, Flag, Fuel } from "lucide-react";
import { WorkExpense, WorkExpenseCategory, WorkSession } from "@/lib/finance-types";
import { formatCurrency } from "@/lib/finance-format";
import { WORK_EXPENSE_CATEGORIES, FIN_ICON_MAP } from "@/lib/finance-categories";
import { WorkExpenseModal } from "./work-expense-modal";
import { FinishSessionModal } from "./finish-session-modal";

export function ActiveSessionPanel({
  session,
  expenses,
  onAddExpense,
  onFinish,
}: {
  session: WorkSession;
  expenses: WorkExpense[];
  onAddExpense: (
    sessionId: string,
    input: {
      category: WorkExpenseCategory;
      amount?: number;
      paymentMethod?: string;
      description?: string;
      odometer?: number | null;
      liters?: number | null;
      pricePerLiter?: number | null;
      gasStation?: string | null;
    }
  ) => Promise<unknown>;
  onFinish: (
    sessionId: string,
    input: { odometerEnd?: number | null; cashIncome: number; cardIncome: number; transferIncome: number; otherIncome: number }
  ) => Promise<unknown>;
}) {
  const [addingExpense, setAddingExpense] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="px-4 sm:px-7 py-5 sm:py-6 pb-28">
      <div className="bg-surface2 border border-borderSoft rounded-lg p-4 mb-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-faint font-semibold">
              Jornada en curso
            </div>
            <div className="font-mono text-[15px] font-semibold mt-1">
              Inició a las {session.startTime}
            </div>
            {session.vehicle && (
              <div className="text-[11.5px] text-muted mt-0.5">{session.vehicle}</div>
            )}
          </div>
          <div className="text-right">
            <div className="text-[11px] text-muted">Gastado</div>
            <div className="font-mono text-[16px] font-semibold">{formatCurrency(totalExpense)}</div>
          </div>
        </div>
        {session.incomeGoal != null && (
          <div className="text-[11.5px] text-muted mt-2">
            Meta del día: {formatCurrency(session.incomeGoal)}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[14px] font-bold">Gastos de la jornada ({expenses.length})</h3>
      </div>

      {expenses.length === 0 ? (
        <div className="text-center py-8 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
          Sin gastos registrados todavía.
        </div>
      ) : (
        expenses.map((e) => {
          const meta = WORK_EXPENSE_CATEGORIES.find((c) => c.id === e.category);
          const Icon = meta ? FIN_ICON_MAP[meta.icon] : Fuel;
          return (
            <div
              key={e.id}
              className="flex items-center gap-3 bg-surface border border-borderSoft rounded-md px-3.5 py-2.5 mb-2"
            >
              <div className="w-8 h-8 rounded-md flex items-center justify-center shrink-0 bg-surface2 border border-borderSoft text-muted">
                <Icon size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold">{meta?.name ?? e.category}</div>
                <div className="text-[11px] text-muted">
                  {e.time}
                  {e.description ? ` · ${e.description}` : ""}
                </div>
              </div>
              <div className="font-mono text-[13px] font-semibold shrink-0">
                {formatCurrency(e.amount)}
              </div>
            </div>
          );
        })
      )}

      {/* Floating add button — thumb-reachable, sits above the mobile bottom nav */}
      <button
        onClick={() => setAddingExpense(true)}
        className="fixed bottom-24 md:bottom-8 right-5 md:right-8 w-14 h-14 rounded-full bg-ink text-bg shadow-lg flex items-center justify-center z-20"
        aria-label="Registrar gasto"
      >
        <Plus size={24} />
      </button>

      <div className="fixed bottom-[4.75rem] md:bottom-6 left-4 sm:left-7 right-24 md:right-auto md:left-1/2 md:-translate-x-1/2 z-20">
        <button
          onClick={() => setFinishing(true)}
          className="w-full md:w-auto md:px-8 flex items-center justify-center gap-2 py-3 rounded-full bg-surface border border-border shadow-lg text-[13.5px] font-semibold"
        >
          <Flag size={15} />
          Finalizar jornada
        </button>
      </div>

      {addingExpense && (
        <WorkExpenseModal sessionId={session.id} onSubmit={onAddExpense} onClose={() => setAddingExpense(false)} />
      )}
      {finishing && (
        <FinishSessionModal sessionId={session.id} onSubmit={onFinish} onClose={() => setFinishing(false)} />
      )}
    </div>
  );
}
