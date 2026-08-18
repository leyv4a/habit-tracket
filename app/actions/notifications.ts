"use server";

import { revalidatePath } from "next/cache";
import { updateNotificationPrefs } from "@/lib/notifications";
import { NotificationPrefs } from "@/lib/finance-types";

export async function saveNotificationPrefsAction(prefs: NotificationPrefs) {
  await updateNotificationPrefs(prefs);
  revalidatePath("/finanzas/notificaciones");
}
