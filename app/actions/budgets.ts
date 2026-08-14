"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as budgets from "@/lib/budgets";

const schema = z.object({
  categoryId: z.string().optional(),
  amount: z.coerce.number().positive("El monto debe ser mayor a 0"),
});

export async function createBudgetAction(formData: FormData) {
  const parsed = schema.parse({
    categoryId: formData.get("categoryId") || undefined,
    amount: formData.get("amount"),
  });
  await budgets.createBudget({ categoryId: parsed.categoryId || null, amount: parsed.amount });
  revalidatePath("/finanzas/presupuestos");
  revalidatePath("/finanzas");
}

export async function updateBudgetAction(id: string, formData: FormData) {
  const amount = z.coerce.number().positive().parse(formData.get("amount"));
  await budgets.updateBudget(id, amount);
  revalidatePath("/finanzas/presupuestos");
  revalidatePath("/finanzas");
}

export async function deleteBudgetAction(id: string) {
  await budgets.deleteBudget(id);
  revalidatePath("/finanzas/presupuestos");
  revalidatePath("/finanzas");
}
