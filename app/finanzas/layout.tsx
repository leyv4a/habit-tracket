import { isFinanceUnlocked } from "@/lib/finance-auth";
import { PinGate } from "@/components/finance/pin-gate";

export default async function FinanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const unlocked = await isFinanceUnlocked();
  if (!unlocked) return <PinGate />;

  return <div className="min-h-screen flex flex-col pb-16 md:pb-0">{children}</div>;
}
