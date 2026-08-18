import { Info } from "lucide-react";
import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { AlertsFeed } from "@/components/finance/alerts-feed";
import { NotificationPrefsForm } from "@/components/finance/notification-prefs-form";
import { getAlerts, getNotificationPrefs } from "@/lib/notifications";

export default async function NotificacionesPage() {
  const [alerts, prefs] = await Promise.all([getAlerts(), getNotificationPrefs()]);

  return (
    <>
      <FinanceTopbar title="Notificaciones" subtitle="Alertas y recordatorios" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6 max-w-lg mx-auto flex flex-col gap-6">
        <div className="flex items-start gap-2.5 bg-surface2 border border-borderSoft rounded-md px-3.5 py-3 text-[11.5px] text-muted">
          <Info size={14} className="mt-0.5 shrink-0" />
          Estas alertas se calculan cada vez que abres la app — no son notificaciones push que
          lleguen a tu teléfono con la app cerrada. Eso requiere una pieza aparte (Service Worker +
          Web Push); si la quieres, es el siguiente paso natural.
        </div>

        <section>
          <h3 className="text-[14px] font-bold mb-3">Alertas actuales</h3>
          <AlertsFeed alerts={alerts} />
        </section>

        <section>
          <h3 className="text-[14px] font-bold mb-3">Qué quieres que te avise</h3>
          <NotificationPrefsForm initial={prefs} />
        </section>
      </div>
    </>
  );
}
