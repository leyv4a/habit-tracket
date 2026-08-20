"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Navigation } from "lucide-react";
import clsx from "clsx";
import type { CalendarDay } from "@/lib/calendar";
import { formatCurrency } from "@/lib/finance-format";

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const DOW = ["L", "M", "M", "J", "V", "S", "D"];

export function FinanceCalendar({
  year,
  month,
  days,
}: {
  year: number;
  month: number;
  days: Record<string, CalendarDay>;
}) {
  const [selected, setSelected] = useState<string | null>(null);

  const cells = useMemo(() => {
    const first = new Date(year, month - 1, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month, 0).getDate();
    const out: (string | null)[] = Array(startOffset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      out.push(`${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }
    return out;
  }, [year, month]);

  const prevMonth = month === 1 ? { y: year - 1, m: 12 } : { y: year, m: month - 1 };
  const nextMonth = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  const selectedDay = selected ? days[selected] : null;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <Link
          href={`/finanzas/calendario?year=${prevMonth.y}&month=${prevMonth.m}`}
          className="p-2 rounded-md border border-border text-muted hover:text-text hover:bg-surface2"
        >
          <ChevronLeft size={16} />
        </Link>
        <span className="font-semibold text-[14px]">
          {MONTH_NAMES[month - 1]} {year}
        </span>
        <Link
          href={`/finanzas/calendario?year=${nextMonth.y}&month=${nextMonth.m}`}
          className="p-2 rounded-md border border-border text-muted hover:text-text hover:bg-surface2"
        >
          <ChevronRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-7 gap-1.5 mb-1.5">
        {DOW.map((d, i) => (
          <div key={i} className="text-center text-[10px] font-semibold text-faint">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((date, i) => {
          if (!date) return <div key={i} />;
          const day = days[date];
          const isSelected = selected === date;
          const tone = !day
            ? "bg-surface2"
            : day.balance > 0
            ? "bg-success/15"
            : day.balance < 0
            ? "bg-danger/15"
            : "bg-surface3";
          return (
            <button
              key={date}
              onClick={() => setSelected(date)}
              className={clsx(
                "aspect-square rounded-md flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium relative",
                tone,
                isSelected && "ring-2 ring-ink"
              )}
            >
              <span>{Number(date.slice(-2))}</span>
              {day?.hasJornada && <Navigation size={9} className="text-accentText" />}
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <div className="mt-5 bg-surface border border-borderSoft rounded-lg p-4">
          <div className="font-semibold text-[13.5px] mb-2">
            {new Date(selectedDay.date + "T00:00:00").toLocaleDateString("es-MX", {
              day: "numeric",
              month: "long",
            })}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-[10px] text-muted">Ingresos</div>
              <div className="font-mono text-[13px] font-semibold text-success">
                {formatCurrency(selectedDay.income)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-muted">Gastos</div>
              <div className="font-mono text-[13px] font-semibold">{formatCurrency(selectedDay.expense)}</div>
            </div>
            <div>
              <div className="text-[10px] text-muted">Balance</div>
              <div className="font-mono text-[13px] font-semibold">{formatCurrency(selectedDay.balance)}</div>
            </div>
          </div>
          {selectedDay.hasJornada && (
            <div className="flex items-center gap-1.5 mt-3 text-[11.5px] text-accentText font-medium">
              <Navigation size={12} />
              Tuviste una jornada este día
            </div>
          )}
        </div>
      )}
    </div>
  );
}
