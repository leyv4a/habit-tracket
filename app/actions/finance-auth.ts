"use server";

import { revalidatePath } from "next/cache";
import { verifyPin, createFinanceSession, destroyFinanceSession, changePin } from "@/lib/finance-auth";

export async function verifyPinAction(pin: string): Promise<{ ok: boolean; error?: string }> {
  if (!/^\d{4}$/.test(pin)) return { ok: false, error: "El PIN debe tener 4 dígitos" };
  const valid = await verifyPin(pin);
  if (!valid) return { ok: false, error: "PIN incorrecto" };
  await createFinanceSession();
  revalidatePath("/finanzas");
  return { ok: true };
}

export async function logoutFinanceAction(): Promise<void> {
  await destroyFinanceSession();
  revalidatePath("/finanzas");
}

export async function changePinAction(newPin: string): Promise<{ ok: boolean; error?: string }> {
  if (!/^\d{4}$/.test(newPin)) return { ok: false, error: "El PIN debe tener 4 dígitos" };
  await changePin(newPin);
  return { ok: true };
}
