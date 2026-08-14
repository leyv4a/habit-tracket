"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as subs from "@/lib/subscriptions";

function revalidate() {
  revalidatePath("/finanzas/suscripciones");
}

const schema = z.object({
  name: z.string().min(1).max(60),
  amount: z.coerce.number().positive(),
  billingDay: z.coerce.number().min(1).max(31),
  categoryId: z.string().optional(),
});

export async function createSubscriptionAction(formData: FormData) {
  const parsed = schema.parse({
    name: formData.get("name"),
    amount: formData.get("amount"),
    billingDay: formData.get("billingDay"),
    categoryId: formData.get("categoryId") || undefined,
  });
  await subs.createSubscription({ ...parsed, categoryId: parsed.categoryId || null });
  revalidate();
}

export async function toggleSubscriptionAction(id: string, active: boolean) {
  await subs.toggleSubscriptionActive(id, active);
  revalidate();
}

export async function deleteSubscriptionAction(id: string) {
  await subs.deleteSubscription(id);
  revalidate();
}
