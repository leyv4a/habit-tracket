"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as accounts from "@/lib/accounts";
import * as tx from "@/lib/transactions";
import { AccountType, TxKind } from "@/lib/finance-types";

function revalidateFinance() {
  revalidatePath("/finanzas");
  revalidatePath("/finanzas/movimientos");
  revalidatePath("/finanzas/cuentas");
}

const accountSchema = z.object({
  name: z.string().min(1).max(60),
  type: z.string(),
  color: z.string(),
  icon: z.string(),
});

export async function createAccountAction(formData: FormData) {
  const parsed = accountSchema.parse({
    name: formData.get("name"),
    type: formData.get("type"),
    color: formData.get("color"),
    icon: formData.get("icon"),
  });
  const balance = Number(formData.get("balance") ?? 0);
  await accounts.createAccount({ ...parsed, type: parsed.type as AccountType, balance });
  revalidateFinance();
}

export async function updateAccountAction(id: string, formData: FormData) {
  const parsed = accountSchema.parse({
    name: formData.get("name"),
    type: formData.get("type"),
    color: formData.get("color"),
    icon: formData.get("icon"),
  });
  await accounts.updateAccount(id, { ...parsed, type: parsed.type as AccountType });
  revalidateFinance();
}

export async function deleteAccountAction(id: string) {
  await accounts.deleteAccount(id);
  revalidateFinance();
}

const txSchema = z.object({
  kind: z.enum(["income", "expense", "transfer"]),
  amount: z.coerce.number().positive("El monto debe ser mayor a 0"),
  description: z.string().max(200).optional(),
  categoryId: z.string().optional(),
  accountId: z.string().min(1, "Elige una cuenta"),
  toAccountId: z.string().optional(),
  paymentMethod: z.string().optional(),
  note: z.string().max(300).optional(),
});

export async function createTransactionAction(formData: FormData) {
  const parsed = txSchema.parse({
    kind: formData.get("kind"),
    amount: formData.get("amount"),
    description: formData.get("description") ?? "",
    categoryId: formData.get("categoryId") ?? undefined,
    accountId: formData.get("accountId"),
    toAccountId: formData.get("toAccountId") ?? undefined,
    paymentMethod: formData.get("paymentMethod") ?? "",
    note: formData.get("note") ?? "",
  });

  if (parsed.kind === "transfer") {
    if (!parsed.toAccountId || parsed.toAccountId === parsed.accountId) {
      throw new Error("Elige una cuenta destino distinta a la de origen");
    }
  }

  await tx.createTransaction({
    kind: parsed.kind as TxKind,
    amount: parsed.amount,
    description: parsed.description,
    categoryId: parsed.categoryId || null,
    accountId: parsed.accountId,
    toAccountId: parsed.toAccountId || null,
    paymentMethod: parsed.paymentMethod,
    note: parsed.note,
  });
  revalidateFinance();
}

export async function deleteTransactionAction(id: string) {
  await tx.deleteTransaction(id);
  revalidateFinance();
}
