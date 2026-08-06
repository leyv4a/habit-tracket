"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as db from "@/lib/habits";
import { CheckStatus } from "@/lib/types";

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Formato de hora inválido");

const habitSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio").max(80),
  description: z.string().max(300).optional(),
  category: z.string(),
  color: z.string(),
  icon: z.string(),
  priority: z.enum(["alta", "media", "baja"]),
  weeklyGoal: z.coerce.number().min(1).max(7),
  reminders: z.array(timeSchema).max(3, "Máximo 3 recordatorios por hábito").optional(),
});

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/habitos");
  revalidatePath("/semana");
}

export async function createHabitAction(formData: FormData) {
  const parsed = habitSchema.parse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    category: formData.get("category"),
    color: formData.get("color"),
    icon: formData.get("icon"),
    priority: formData.get("priority"),
    weeklyGoal: formData.get("weeklyGoal"),
    reminders: formData.getAll("reminders"),
  });
  await db.createHabit(parsed as any);
  revalidateAll();
}

export async function updateHabitAction(id: string, formData: FormData) {
  const parsed = habitSchema.parse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    category: formData.get("category"),
    color: formData.get("color"),
    icon: formData.get("icon"),
    priority: formData.get("priority"),
    weeklyGoal: formData.get("weeklyGoal"),
    reminders: formData.getAll("reminders"),
  });
  await db.updateHabit(id, parsed as any);
  revalidateAll();
}

export async function deleteHabitAction(id: string) {
  await db.deleteHabit(id);
  revalidateAll();
}

export async function duplicateHabitAction(id: string) {
  await db.duplicateHabit(id);
  revalidateAll();
}

export async function toggleArchiveAction(id: string, active: boolean) {
  await db.setHabitActive(id, active);
  revalidateAll();
}

export async function setCheckAction(
  habitId: string,
  date: string,
  status: CheckStatus | null
) {
  await db.setCheck(habitId, date, status);
  revalidateAll();
}

export async function cycleCheckAction(habitId: string, date: string) {
  await db.cycleCheck(habitId, date);
  revalidateAll();
}
