"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, ListChecks, CalendarDays, Flame, Sun, Moon, X, Lock } from "lucide-react";
import clsx from "clsx";
import { useMobileNav } from "./mobile-nav-context";

const NAV = [
  { href: "/", label: "Panel", icon: LayoutDashboard },
  { href: "/habitos", label: "Hábitos", icon: ListChecks },
  { href: "/semana", label: "Semana", icon: CalendarDays },
  { href: "/finanzas", label: "Finanzas", icon: Lock },
];

export function Sidebar({ streak = 0 }: { streak?: number }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const { open, setOpen } = useMobileNav();

  useEffect(() => {
    const stored = localStorage.getItem("habito-theme");
    const isDark = stored === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  // Close the drawer automatically if the viewport grows past mobile.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handler = () => mq.matches && setOpen(false);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [setOpen]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("habito-theme", next ? "dark" : "light");
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={clsx(
          "w-64 md:w-56 shrink-0 border-r border-border bg-surface p-3.5 flex flex-col gap-6",
          "fixed inset-y-0 left-0 z-40 transition-transform duration-200 ease-out",
          "md:static md:translate-x-0 md:z-auto",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-2 pt-0.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-ink flex items-center justify-center">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgb(var(--bg))" strokeWidth="2.2">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <span className="text-[15px] font-bold tracking-tight">Hábito</span>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="md:hidden p-1.5 rounded-md text-muted hover:bg-surface2"
            aria-label="Cerrar menú"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex flex-col gap-0.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={clsx(
                  "flex items-center gap-2.5 px-2.5 py-2.5 md:py-2 rounded-md text-[13px] font-medium transition-colors",
                  active ? "bg-ink text-bg" : "text-muted hover:bg-surface2 hover:text-text"
                )}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-2">
          <div className="flex items-center gap-2.5 px-2.5 py-2.5 rounded-md bg-surface2 border border-borderSoft">
            <div className="w-6 h-6 rounded-md bg-accent/10 flex items-center justify-center shrink-0">
              <Flame size={14} className="text-accentText" />
            </div>
            <div>
              <div className="font-mono text-[12.5px] font-semibold">
                {streak} {streak === 1 ? "día" : "días"}
              </div>
              <div className="text-[10px] text-muted">Racha actual</div>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center gap-1.5 px-2 py-2 rounded-md border border-border text-[12px] font-medium text-muted hover:bg-surface2 hover:text-text"
          >
            {dark ? <Sun size={13} /> : <Moon size={13} />}
            {dark ? "Modo claro" : "Modo oscuro"}
          </button>
        </div>
      </aside>
    </>
  );
}
