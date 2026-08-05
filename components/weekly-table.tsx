"use client";

import { useTransition } from "react";
import { Check } from "lucide-react";
import clsx from "clsx";
import { ICON_MAP } from "@/lib/icons";
import { DAY_LABELS, habitWeeklyRow, todayIndex } from "@/lib/stats";
import { HabitWithChecks } from "@/lib/types";
import { cycleCheckAction } from "@/app/actions/habits";

export function WeeklyTable({
  habits,
  keys,
}: {
  habits: HabitWithChecks[];
  keys: string[];
}) {
  const [pending, startTransition] = useTransition();
  const idx = todayIndex();

  return (
    <>
      <div className="bg-surface border-y sm:border border-borderSoft sm:rounded-lg overflow-x-auto shadow-sm -mx-4 sm:mx-0">
        <table className="w-full border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-surface2 border-b border-borderSoft">
              <th className="text-left pl-4 py-2.5 text-[10px] uppercase tracking-wide text-faint font-semibold">
                Hábito
              </th>
              {DAY_LABELS.map((d, i) => (
                <th
                  key={d}
                  className={clsx(
                    "py-2.5 text-[10px] uppercase tracking-wide font-semibold",
                    i === idx ? "text-text" : "text-faint"
                  )}
                >
                  {d}
                </th>
              ))}
              <th className="text-[10px] uppercase tracking-wide text-faint font-semibold">Total</th>
              <th className="text-[10px] uppercase tracking-wide text-faint font-semibold">%</th>
              <th className="text-[10px] uppercase tracking-wide text-faint font-semibold">Progreso</th>
              <th className="text-[10px] uppercase tracking-wide text-faint font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {habits.map((h) => {
              const Icon = ICON_MAP[h.icon];
              const { done, partial, pct, status } = habitWeeklyRow(h, keys);
              return (
                <tr key={h.id} className="border-b border-borderSoft last:border-0">
                  <td className="pl-4 py-2.5 text-left">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-5 h-5 rounded flex items-center justify-center bg-surface2"
                        style={{ color: h.color }}
                      >
                        <Icon size={11} />
                      </span>
                      <span className="font-semibold text-[12.5px]">{h.name}</span>
                    </div>
                  </td>
                  {keys.map((k) => {
                    const state = h.checks[k];
                    return (
                      <td key={k} className="text-center">
                        <button
                          disabled={pending}
                          onClick={() =>
                            startTransition(() => cycleCheckAction(h.id, k))
                          }
                          className={clsx(
                            "w-6 h-6 rounded-md mx-auto flex items-center justify-center transition-transform hover:scale-105",
                            state === "done" && "bg-ink text-bg",
                            state === "partial" &&
                              "bg-surface border border-dashed border-faint",
                            !state && "bg-surface3"
                          )}
                        >
                          {state === "done" && <Check size={12} strokeWidth={3} />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="font-mono text-[12px]">{done + partial * 0.5}/7</td>
                  <td className="font-mono text-[12px]">{pct}%</td>
                  <td>
                    <div className="w-16 h-1.5 rounded bg-surface3 overflow-hidden mx-auto">
                      <div className="h-full rounded bg-ink" style={{ width: `${pct}%` }} />
                    </div>
                  </td>
                  <td>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded border border-borderSoft">
                      {status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 px-1 text-[11.5px] text-muted">
        Clic en una celda para alternar: vacío → completado → parcial.
      </p>
    </>
  );
}
