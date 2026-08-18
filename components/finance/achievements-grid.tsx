import { Trophy, Lock } from "lucide-react";
import clsx from "clsx";
import { Achievement, XpSummary } from "@/lib/finance-types";

export function XpCard({ xp }: { xp: XpSummary }) {
  const pct = Math.round((xp.xpIntoLevel / xp.xpForNextLevel) * 100);
  return (
    <div className="bg-surface2 border border-borderSoft rounded-lg p-5 text-center mb-5">
      <div className="text-[11px] uppercase tracking-wide text-faint font-semibold">
        Nivel {xp.level} · {xp.title}
      </div>
      <div className="font-mono text-[28px] font-bold mt-1.5">{xp.xp} XP</div>
      <div className="h-1.5 rounded bg-surface3 overflow-hidden mt-3 max-w-xs mx-auto">
        <div className="h-full rounded bg-ink" style={{ width: `${pct}%` }} />
      </div>
      <div className="text-[11px] text-muted mt-1.5">
        {xp.xpIntoLevel} / {xp.xpForNextLevel} XP para el siguiente nivel
      </div>
    </div>
  );
}

export function AchievementsGrid({ achievements }: { achievements: Achievement[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {achievements.map((a) => (
        <div
          key={a.id}
          className={clsx(
            "flex items-center gap-3 border rounded-md px-3.5 py-3",
            a.unlocked ? "bg-surface border-borderSoft" : "bg-surface2 border-borderSoft opacity-60"
          )}
        >
          <div
            className={clsx(
              "w-9 h-9 rounded-md flex items-center justify-center shrink-0",
              a.unlocked ? "bg-accent/10 text-accentText" : "bg-surface3 text-faint"
            )}
          >
            {a.unlocked ? <Trophy size={16} /> : <Lock size={14} />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold">{a.name}</div>
            <div className="text-[11px] text-muted">{a.description}</div>
          </div>
          {a.progressLabel && !a.unlocked && (
            <span className="text-[10.5px] font-mono text-muted shrink-0">{a.progressLabel}</span>
          )}
        </div>
      ))}
    </div>
  );
}
