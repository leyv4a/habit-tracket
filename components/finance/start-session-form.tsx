"use client";

import { useTransition } from "react";

export function StartSessionForm({
  onStart,
}: {
  onStart: (input: { vehicle?: string; odometerStart?: number | null; incomeGoal?: number | null }) => Promise<unknown>;
}) {
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    const vehicle = String(formData.get("vehicle") ?? "");
    const odometerStartRaw = formData.get("odometerStart");
    const incomeGoalRaw = formData.get("incomeGoal");
    startTransition(async () => {
      await onStart({
        vehicle,
        odometerStart: odometerStartRaw ? Number(odometerStartRaw) : null,
        incomeGoal: incomeGoalRaw ? Number(incomeGoalRaw) : null,
      });
    });
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-3.5 max-w-sm mx-auto pt-6">
      <div className="flex flex-col gap-1.5">
        <label className="text-[11.5px] font-semibold text-muted">Vehículo (opcional)</label>
        <input name="vehicle" maxLength={60} placeholder="Ej. Nissan Versa 2021" className="input" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-[11.5px] font-semibold text-muted">Odómetro inicial (opcional)</label>
        <input type="number" name="odometerStart" step="0.1" placeholder="Km actuales" className="input" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-[11.5px] font-semibold text-muted">Meta de ingresos del día (opcional)</label>
        <input type="number" name="incomeGoal" step="0.01" placeholder="$1,500" className="input" />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full py-3 rounded-md bg-ink text-bg text-[14px] font-semibold disabled:opacity-50 mt-2"
      >
        {pending ? "Iniciando…" : "Iniciar jornada"}
      </button>
    </form>
  );
}
