import clsx from "clsx";

export function StatCard({
  label,
  value,
  foot,
  accent,
  bar,
}: {
  label: string;
  value: string | number;
  foot: string;
  accent?: boolean;
  bar?: number;
}) {
  return (
    <div className="bg-surface border border-borderSoft rounded-lg p-4 shadow-sm">
      <div className="text-[11px] uppercase tracking-wide text-faint font-semibold">
        {label}
      </div>
      <div
        className={clsx(
          "font-mono text-[25px] font-semibold mt-1.5 tracking-tight",
          accent && "text-accentText"
        )}
      >
        {value}
      </div>
      <div className="text-[11.5px] text-muted mt-1">{foot}</div>
      {bar !== undefined && (
        <div className="h-1 rounded bg-surface3 mt-2.5 overflow-hidden">
          <div className="h-full rounded bg-ink" style={{ width: `${bar}%` }} />
        </div>
      )}
    </div>
  );
}
