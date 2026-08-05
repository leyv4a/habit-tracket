"use client";

import { useState, useTransition } from "react";
import { X, Clock, Plus } from "lucide-react";
import clsx from "clsx";
import { CATEGORIES, SWATCHES } from "@/lib/categories";
import { ICON_KEYS, ICON_MAP } from "@/lib/icons";
import { CategoryId, IconKey, Priority, Habit } from "@/lib/types";
import { createHabitAction, updateHabitAction } from "@/app/actions/habits";

export function HabitModal({
  habit,
  onClose,
}: {
  habit?: Habit;
  onClose: () => void;
}) {
  const isEdit = !!habit;
  const [color, setColor] = useState(habit?.color ?? SWATCHES[0]);
  const [icon, setIcon] = useState<IconKey>(habit?.icon ?? ICON_KEYS[0]);
  const [reminders, setReminders] = useState<string[]>(habit?.reminders ?? []);
  const [newReminder, setNewReminder] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function addReminder() {
    if (!newReminder || reminders.length >= 3) return;
    if (reminders.includes(newReminder)) return;
    setReminders([...reminders, newReminder].sort());
    setNewReminder("");
  }

  function removeReminder(time: string) {
    setReminders(reminders.filter((r) => r !== time));
  }

  function handleSubmit(formData: FormData) {
    formData.set("color", color);
    formData.set("icon", icon);
    setError(null);
    startTransition(async () => {
      try {
        if (isEdit) await updateHabitAction(habit!.id, formData);
        else await createHabitAction(formData);
        onClose();
      } catch (e) {
        setError("Revisa los campos del formulario.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-5"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-surface border border-border rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-[18px] py-4 border-b border-borderSoft">
          <h3 className="text-[15.5px] font-bold">
            {isEdit ? "Editar hábito" : "Nuevo hábito"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-muted hover:bg-surface2 hover:text-text"
          >
            <X size={16} />
          </button>
        </div>

        <form action={handleSubmit} className="px-[18px] py-4 flex flex-col gap-3.5">
          <Field label="Nombre">
            <input
              name="name"
              defaultValue={habit?.name}
              required
              maxLength={80}
              placeholder="Ej. Leer 20 páginas"
              className="input"
            />
          </Field>

          <Field label="Descripción">
            <textarea
              name="description"
              defaultValue={habit?.description}
              rows={2}
              maxLength={300}
              placeholder="Opcional"
              className="input resize-none"
            />
          </Field>

          <div className="grid grid-cols-2 gap-2.5">
            <Field label="Categoría">
              <select
                name="category"
                defaultValue={habit?.category ?? CATEGORIES[0].id}
                className="input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Prioridad">
              <select
                name="priority"
                defaultValue={(habit?.priority ?? "media") as Priority}
                className="input"
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </Field>
          </div>

          <Field label="Color">
            <div className="flex gap-2 flex-wrap">
              {SWATCHES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ background: c }}
                  className={clsx(
                    "w-[22px] h-[22px] rounded-full border-2",
                    color === c ? "border-ink" : "border-transparent"
                  )}
                />
              ))}
            </div>
          </Field>

          <Field label="Icono">
            <div className="flex gap-1.5 flex-wrap">
              {ICON_KEYS.map((key) => {
                const Icon = ICON_MAP[key];
                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setIcon(key)}
                    className={clsx(
                      "w-[30px] h-[30px] rounded-md flex items-center justify-center border-[1.5px] bg-surface2",
                      icon === key ? "border-ink" : "border-transparent"
                    )}
                  >
                    <Icon size={14} />
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Meta semanal (días)">
            <input
              type="number"
              name="weeklyGoal"
              min={1}
              max={7}
              defaultValue={habit?.weeklyGoal ?? 5}
              className="input"
            />
          </Field>

          <Field label={`Recordatorios (opcional, máx. 3)`}>
            {reminders.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-1">
                {reminders.map((r) => (
                  <span
                    key={r}
                    className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-surface2 border border-borderSoft text-[12px] font-mono"
                  >
                    <Clock size={11} className="text-accentText" />
                    {r}
                    <button
                      type="button"
                      onClick={() => removeReminder(r)}
                      className="p-0.5 rounded-full hover:bg-surface3 text-muted hover:text-text"
                    >
                      <X size={11} />
                    </button>
                    <input type="hidden" name="reminders" value={r} />
                  </span>
                ))}
              </div>
            )}
            {reminders.length < 3 ? (
              <div className="flex gap-2">
                <input
                  type="time"
                  value={newReminder}
                  onChange={(e) => setNewReminder(e.target.value)}
                  className="input flex-1"
                />
                <button
                  type="button"
                  onClick={addReminder}
                  disabled={!newReminder}
                  className="px-3 rounded-md border border-border text-muted hover:bg-surface2 hover:text-text disabled:opacity-40 flex items-center justify-center"
                >
                  <Plus size={15} />
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-muted">
                Ya tienes 3 recordatorios, el máximo por hábito.
              </p>
            )}
            <p className="text-[11px] text-faint">
              Ej. tomar pastillas: agrega 3:00 pm, 4:00 pm y 5:00 pm.
            </p>
          </Field>

          {error && <p className="text-[12px] text-danger">{error}</p>}

          <div className="flex justify-end gap-2 pt-2 -mx-[18px] -mb-4 px-[18px] py-3.5 border-t border-borderSoft">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md border border-border text-[13px] font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={pending}
              className="px-3.5 py-2 rounded-md bg-ink text-bg text-[13px] font-semibold disabled:opacity-50"
            >
              {pending ? "Guardando…" : "Guardar hábito"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11.5px] font-semibold text-muted">{label}</label>
      {children}
    </div>
  );
}
