"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as savings from "@/lib/savings";

function revalidate() {
  revalidatePath("/finanzas/ahorros");
  revalidatePath("/finanzas/patrimonio");
}

const schema = z.object({
  name: z.string().min(1).max(60),
  targetAmount: z.coerce.number().positive(),
  currentAmount: z.coerce.number().min(0).optional(),
  targetDate: z.string().optional(),
});

export async function createSavingsGoalAction(formData: FormData) {
  const parsed = schema.parse({
    name: formData.get("name"),
    targetAmount: formData.get("targetAmount"),
    currentAmount: formData.get("currentAmount") || 0,
    targetDate: formData.get("targetDate") || undefined,
  });
  await savings.createSavingsGoal({
    name: parsed.name,
    targetAmount: parsed.targetAmount,
    currentAmount: parsed.currentAmount,
    targetDate: parsed.targetDate || null,
  });
  revalidate();
}

export async function contributeSavingsAction(id: string, amount: number) {
  if (amount <= 0) return;
  await savings.contributeSavings(id, amount);
  revalidate();
}

export async function deleteSavingsGoalAction(id: string) {
  await savings.deleteSavingsGoal(id);
  revalidate();
}
