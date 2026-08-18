"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createFinCategory, updateFinCategory, deleteFinCategory } from "@/lib/fin-categories-crud";

function revalidate() {
  revalidatePath("/finanzas/categorias");
  revalidatePath("/finanzas/movimientos");
  revalidatePath("/finanzas/presupuestos");
}

const schema = z.object({
  name: z.string().min(1).max(40),
  kind: z.enum(["income", "expense"]),
  icon: z.string(),
  color: z.string(),
});

export async function createFinCategoryAction(formData: FormData) {
  const parsed = schema.parse({
    name: formData.get("name"),
    kind: formData.get("kind"),
    icon: formData.get("icon"),
    color: formData.get("color"),
  });
  await createFinCategory(parsed);
  revalidate();
}

export async function updateFinCategoryAction(id: string, formData: FormData) {
  const parsed = z
    .object({ name: z.string().min(1).max(40), icon: z.string(), color: z.string() })
    .parse({
      name: formData.get("name"),
      icon: formData.get("icon"),
      color: formData.get("color"),
    });
  await updateFinCategory(id, parsed);
  revalidate();
}

export async function deleteFinCategoryAction(id: string) {
  await deleteFinCategory(id);
  revalidate();
}
