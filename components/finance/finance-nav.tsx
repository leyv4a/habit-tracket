"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ArrowLeftRight, Wallet, Navigation, Grid2x2, PieChart, PiggyBank, Landmark, CreditCard, Repeat, Scale, CalendarDays, BarChart3, Trophy, Bell, Tags } from "lucide-react";
import clsx from "clsx";

const NAV_PRIMARY = [
  { href: "/finanzas", label: "Resumen", icon: LayoutDashboard },
  { href: "/finanzas/movimientos", label: "Movimientos", icon: ArrowLeftRight },
  { href: "/finanzas/cuentas", label: "Cuentas", icon: Wallet },
  { href: "/finanzas/jornada", label: "Jornada", icon: Navigation },
  { href: "/finanzas/mas", label: "Más", icon: Grid2x2 },
];

// Desktop has room to show everything in one row, no need for the "Más" hub.
const NAV_DESKTOP = [
  ...NAV_PRIMARY.slice(0, 4),
  { href: "/finanzas/presupuestos", label: "Presupuestos", icon: PieChart },
  { href: "/finanzas/ahorros", label: "Ahorros", icon: PiggyBank },
  { href: "/finanzas/deudas", label: "Deudas", icon: Landmark },
  { href: "/finanzas/tarjetas", label: "Tarjetas", icon: CreditCard },
  { href: "/finanzas/suscripciones", label: "Suscripciones", icon: Repeat },
  { href: "/finanzas/patrimonio", label: "Patrimonio", icon: Scale },
  { href: "/finanzas/calendario", label: "Calendario", icon: CalendarDays },
  { href: "/finanzas/estadisticas", label: "Estadísticas", icon: BarChart3 },
  { href: "/finanzas/logros", label: "Logros", icon: Trophy },
  { href: "/finanzas/notificaciones", label: "Notificaciones", icon: Bell },
  { href: "/finanzas/categorias", label: "Categorías", icon: Tags },
];

function isActive(pathname: string, href: string) {
  return href === "/finanzas" ? pathname === href : pathname.startsWith(href);
}

export function FinanceNav() {
  const pathname = usePathname();
  return (
    <>
      {/* Mobile: fixed bottom bar, thumb-reachable — only the 5 most-used sections */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {NAV_PRIMARY.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium",
                active ? "text-ink" : "text-faint"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Desktop: horizontal, scrollable if it doesn't fit — every section listed */}
      <nav className="hidden md:flex gap-1 px-7 border-b border-borderSoft overflow-x-auto whitespace-nowrap">
        {NAV_DESKTOP.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-2 px-3 py-2.5 text-[13px] font-medium border-b-2 -mb-px shrink-0",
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
