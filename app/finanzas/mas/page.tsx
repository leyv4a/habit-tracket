import Link from "next/link";
import { PieChart, PiggyBank, Landmark, CreditCard, Repeat, Scale, CalendarDays, BarChart3, Trophy, Bell, Tags, ChevronRight } from "lucide-react";
import { FinanceTopbar } from "@/components/finance/finance-topbar";
import { FinanceNav } from "@/components/finance/finance-nav";

const ITEMS = [
  { href: "/finanzas/presupuestos", label: "Presupuestos", desc: "Límites por categoría y mensual", icon: PieChart },
  { href: "/finanzas/ahorros", label: "Ahorros", desc: "Metas y proyección", icon: PiggyBank },
  { href: "/finanzas/deudas", label: "Deudas", desc: "Saldos y pagos", icon: Landmark },
  { href: "/finanzas/tarjetas", label: "Tarjetas de crédito", desc: "Uso, corte y fecha de pago", icon: CreditCard },
  { href: "/finanzas/suscripciones", label: "Suscripciones", desc: "Gastos recurrentes", icon: Repeat },
  { href: "/finanzas/patrimonio", label: "Patrimonio neto", desc: "Activos menos deudas", icon: Scale },
  { href: "/finanzas/calendario", label: "Calendario", desc: "Tu mes día por día", icon: CalendarDays },
  { href: "/finanzas/estadisticas", label: "Estadísticas", desc: "Gráficas y rentabilidad de jornada", icon: BarChart3 },
  { href: "/finanzas/logros", label: "Logros", desc: "XP, nivel y logros", icon: Trophy },
  { href: "/finanzas/notificaciones", label: "Notificaciones", desc: "Alertas y recordatorios", icon: Bell },
  { href: "/finanzas/categorias", label: "Categorías", desc: "Personaliza ingresos y gastos", icon: Tags },
];

export default function MasPage() {
  return (
    <>
      <FinanceTopbar title="Más" subtitle="Presupuestos, deudas, ahorros y más" />
      <FinanceNav />
      <div className="px-4 sm:px-7 py-5 sm:py-6">
        {ITEMS.map(({ href, label, desc, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3.5 bg-surface border border-borderSoft rounded-md px-4 py-3.5 mb-2"
          >
            <div className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 bg-surface2 border border-borderSoft text-muted">
              <Icon size={17} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-[13.5px]">{label}</div>
              <div className="text-[11.5px] text-muted">{desc}</div>
            </div>
            <ChevronRight size={16} className="text-faint shrink-0" />
          </Link>
        ))}
      </div>
    </>
  );
}
