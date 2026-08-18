import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";
import { XpCard, AchievementsGrid } from "@/components/finance/achievements-grid";
import { getXpSummary, getAchievements } from "@/lib/gamification";

export default async function LogrosPage() {
  const [xp, achievements] = await Promise.all([getXpSummary(), getAchievements()]);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <>
      <FinanceTopbar title="Logros" subtitle="Tu progreso financiero" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6 max-w-lg mx-auto">
        <XpCard xp={xp} />
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[14px] font-bold">
            Logros ({unlockedCount}/{achievements.length})
          </h3>
        </div>
        <AchievementsGrid achievements={achievements} />
      </div>
    </>
  );
}
