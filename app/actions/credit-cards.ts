"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as cards from "@/lib/credit-cards";

function revalidate() {
  revalidatePath("/finanzas/tarjetas");
  revalidatePath("/finanzas/patrimonio");
}

const schema = z.object({
  name: z.string().min(1).max(60),
  limitAmount: z.coerce.number().positive(),
  balance: z.coerce.number().min(0).optional(),
  cutDay: z.coerce.number().min(1).max(31).optional(),
  paymentDay: z.coerce.number().min(1).max(31).optional(),
  minPayment: z.coerce.number().min(0).optional(),
  noInterestPayment: z.coerce.number().min(0).optional(),
});

export async function createCreditCardAction(formData: FormData) {
  const parsed = schema.parse({
    name: formData.get("name"),
    limitAmount: formData.get("limitAmount"),
    balance: formData.get("balance") || 0,
    cutDay: formData.get("cutDay") || undefined,
    paymentDay: formData.get("paymentDay") || undefined,
    minPayment: formData.get("minPayment") || undefined,
    noInterestPayment: formData.get("noInterestPayment") || undefined,
  });
  await cards.createCreditCard({
    ...parsed,
    cutDay: parsed.cutDay ?? null,
    paymentDay: parsed.paymentDay ?? null,
    minPayment: parsed.minPayment ?? null,
    noInterestPayment: parsed.noInterestPayment ?? null,
  });
  revalidate();
}

export async function registerCardPaymentAction(id: string, amount: number) {
  if (amount <= 0) return;
  await cards.registerCardPayment(id, amount);
  revalidate();
}

export async function deleteCreditCardAction(id: string) {
  await cards.deleteCreditCard(id);
  revalidate();
}
