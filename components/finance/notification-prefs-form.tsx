"use client";

import { useState, useTransition } from "react";
import { NotificationPrefs } from "@/lib/finance-types";
import { saveNotificationPrefsAction } from "@/app/actions/notifications";

const OPTIONS: { key: keyof NotificationPrefs; label: string; desc: string }[] = [
  { key: "remindExpense", label: "Registrar gastos", desc: "Avisa si no has registrado nada hoy" },
  { key: "remindFinishJornada", label: "Finalizar jornada", desc: "Avisa si una jornada lleva más de 10 horas abierta" },
  { key: "remindDailyGoal", label: "Meta diaria", desc: "Progreso de tu meta de ingresos del día" },
  { key: "remindBudget", label: "Presupuesto", desc: "Avisa cerca del límite o al excederlo" },
  { key: "remindCardPayment", label: "Pago de tarjeta", desc: "Avisa 5 días antes de la fecha de pago" },
  { key: "remindSavings", label: "Metas de ahorro", desc: "Avisa si una meta con fecha está por vencer" },
  { key: "remindDebt", label: "Deudas", desc: "Avisa 5 días antes del día de pago" },
];

export function NotificationPrefsForm({ initial }: { initial: NotificationPrefs }) {
  const [prefs, setPrefs] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function toggle(key: keyof NotificationPrefs) {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    setSaved(false);
    startTransition(async () => {
      await saveNotificationPrefsAction(next);
      setSaved(true);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {OPTIONS.map((opt) => (
        <label
          key={opt.key}
          className="flex items-center gap-3 bg-surface border border-borderSoft rounded-md px-4 py-3 cursor-pointer"
        >
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold">{opt.label}</div>
            <div className="text-[11px] text-muted">{opt.desc}</div>
          </div>
          <input
            type="checkbox"
            checked={prefs[opt.key]}
            onChange={() => toggle(opt.key)}
            disabled={pending}
            className="w-4 h-4 accent-ink shrink-0"
          />
        </label>
      ))}
      {saved && <p className="text-[11px] text-muted text-center mt-1">Preferencias guardadas.</p>}
    </div>
  );
}
