"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ArrowLeftRight, Wallet, Navigation } from "lucide-react";
import clsx from "clsx";

const NAV = [
  { href: "/finanzas", label: "Resumen", icon: LayoutDashboard },
  { href: "/finanzas/movimientos", label: "Movimientos", icon: ArrowLeftRight },
  { href: "/finanzas/cuentas", label: "Cuentas", icon: Wallet },
  { href: "/finanzas/jornada", label: "Jornada", icon: Navigation },
];

export function FinanceNav() {
  const pathname = usePathname();
  return (
    <>
      {/* Mobile: fixed bottom bar, thumb-reachable */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex flex-col items-center justify-center gap-1 py-2.5 text-[10.5px] font-medium",
                active ? "text-ink" : "text-faint"
              )}
            >
              <Icon size={19} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Desktop: horizontal tabs under the finance topbar */}
      <nav className="hidden md:flex gap-1 px-7 border-b border-borderSoft">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-2 px-3 py-2.5 text-[13px] font-medium border-b-2 -mb-px",
                active
                  ? "border-ink text-text"
                  : "border-transparent text-muted hover:text-text"
              )}
            >
              <Icon size={15} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
