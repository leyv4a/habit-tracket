"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as sessions from "@/lib/work-sessions";
import { WorkExpenseCategory } from "@/lib/finance-types";

function revalidateJornada() {
  revalidatePath("/finanzas");
  revalidatePath("/finanzas/jornada");
  revalidatePath("/finanzas/jornada/historial");
}

export async function startSessionAction(formData: FormData) {
  const vehicle = String(formData.get("vehicle") ?? "");
  const odometerStartRaw = formData.get("odometerStart");
  const incomeGoalRaw = formData.get("incomeGoal");
  await sessions.startSession({
    vehicle,
    odometerStart: odometerStartRaw ? Number(odometerStartRaw) : null,
    incomeGoal: incomeGoalRaw ? Number(incomeGoalRaw) : null,
  });
  revalidateJornada();
}

const workExpenseSchema = z.object({
  category: z.string(),
  amount: z.coerce.number().min(0).optional(),
  paymentMethod: z.string().optional(),
  description: z.string().max(200).optional(),
  odometer: z.coerce.number().optional(),
  liters: z.coerce.number().optional(),
  pricePerLiter: z.coerce.number().optional(),
  gasStation: z.string().optional(),
});

export async function addWorkExpenseAction(sessionId: string, formData: FormData) {
  const raw = {
    category: formData.get("category"),
    amount: formData.get("amount") || undefined,
    paymentMethod: formData.get("paymentMethod") || "",
    description: formData.get("description") || "",
    odometer: formData.get("odometer") || undefined,
    liters: formData.get("liters") || undefined,
    pricePerLiter: formData.get("pricePerLiter") || undefined,
    gasStation: formData.get("gasStation") || undefined,
  };
  const parsed = workExpenseSchema.parse(raw);

  if (parsed.category !== "gasolina" && (parsed.amount === undefined || parsed.amount <= 0)) {
    throw new Error("El monto debe ser mayor a 0");
  }
  if (parsed.category === "gasolina" && !parsed.amount && !(parsed.liters && parsed.pricePerLiter)) {
    throw new Error("Ingresa el total, o litros y precio por litro");
  }

  await sessions.addWorkExpense(sessionId, {
    category: parsed.category as WorkExpenseCategory,
    amount: parsed.amount,
    paymentMethod: parsed.paymentMethod,
    description: parsed.description,
    odometer: parsed.odometer ?? null,
    liters: parsed.liters ?? null,
    pricePerLiter: parsed.pricePerLiter ?? null,
    gasStation: parsed.gasStation ?? null,
  });
  revalidateJornada();
}

export async function deleteWorkExpenseAction(id: string) {
  await sessions.deleteWorkExpense(id);
  revalidateJornada();
}

const finishSchema = z.object({
  odometerEnd: z.coerce.number().optional(),
  cashIncome: z.coerce.number().min(0).default(0),
  cardIncome: z.coerce.number().min(0).default(0),
  transferIncome: z.coerce.number().min(0).default(0),
  otherIncome: z.coerce.number().min(0).default(0),
});

export async function finishSessionAction(sessionId: string, formData: FormData) {
  const parsed = finishSchema.parse({
    odometerEnd: formData.get("odometerEnd") || undefined,
    cashIncome: formData.get("cashIncome") || 0,
    cardIncome: formData.get("cardIncome") || 0,
    transferIncome: formData.get("transferIncome") || 0,
    otherIncome: formData.get("otherIncome") || 0,
  });
  await sessions.finishSession(sessionId, {
    odometerEnd: parsed.odometerEnd ?? null,
    cashIncome: parsed.cashIncome,
    cardIncome: parsed.cardIncome,
    transferIncome: parsed.transferIncome,
    otherIncome: parsed.otherIncome,
  });
  revalidateJornada();
}
