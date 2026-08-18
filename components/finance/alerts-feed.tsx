import { AlertTriangle, Info } from "lucide-react";
import clsx from "clsx";
import { FinAlert } from "@/lib/finance-types";

export function AlertsFeed({ alerts }: { alerts: FinAlert[] }) {
  if (alerts.length === 0) {
    return (
      <div className="text-center py-8 px-5 text-[13px] text-muted border border-dashed border-border rounded-lg">
        Sin alertas por ahora.
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {alerts.map((a) => {
        const Icon = a.severity === "warning" ? AlertTriangle : Info;
        return (
          <div
            key={a.id}
            className={clsx(
              "flex items-start gap-2.5 rounded-md px-3.5 py-2.5 border text-[12.5px]",
              a.severity === "warning"
                ? "bg-warning/10 border-warning/30 text-text"
                : "bg-surface2 border-borderSoft text-text"
            )}
          >
            <Icon size={14} className={clsx("mt-0.5 shrink-0", a.severity === "warning" ? "text-warning" : "text-muted")} />
            {a.message}
          </div>
        );
      })}
    </div>
  );
}
