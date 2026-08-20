import { WifiOff, RefreshCw } from "lucide-react";
import clsx from "clsx";

export function OfflineBanner({ online, pending }: { online: boolean; pending: number }) {
  if (online && pending === 0) return null;

  return (
    <div
      className={clsx(
        "flex items-center gap-2 px-4 sm:px-7 py-2 text-[12px] font-medium",
        !online ? "bg-warning/10 text-text" : "bg-surface2 text-muted"
      )}
    >
      {!online ? (
        <>
          <WifiOff size={13} className="text-warning shrink-0" />
          Sin conexión — lo que registres se guarda en el teléfono y se sube solo al volver la señal.
        </>
      ) : (
        <>
          <RefreshCw size={13} className="shrink-0 animate-spin" />
          Sincronizando {pending} {pending === 1 ? "cambio" : "cambios"} pendientes…
        </>
      )}
    </div>
  );
}
