"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as debts from "@/lib/debts";

function revalidate() {
  revalidatePath("/finanzas/deudas");
  revalidatePath("/finanzas/patrimonio");
}

const schema = z.object({
  name: z.string().min(1).max(60),
  creditor: z.string().max(60).optional(),
  originalAmount: z.coerce.number().positive(),
  interestRate: z.coerce.number().min(0).optional(),
  monthlyPayment: z.coerce.number().min(0).optional(),
  dueDay: z.coerce.number().min(1).max(31).optional(),
});

export async function createDebtAction(formData: FormData) {
  const parsed = schema.parse({
    name: formData.get("name"),
    creditor: formData.get("creditor") || "",
    originalAmount: formData.get("originalAmount"),
    interestRate: formData.get("interestRate") || undefined,
    monthlyPayment: formData.get("monthlyPayment") || undefined,
    dueDay: formData.get("dueDay") || undefined,
  });
  await debts.createDebt({
    ...parsed,
    interestRate: parsed.interestRate ?? null,
    monthlyPayment: parsed.monthlyPayment ?? null,
    dueDay: parsed.dueDay ?? null,
  });
  revalidate();
}

export async function registerDebtPaymentAction(id: string, amount: number) {
  if (amount <= 0) return;
  await debts.registerPayment(id, amount);
  revalidate();
}

export async function deleteDebtAction(id: string) {
  await debts.deleteDebt(id);
  revalidate();
}
