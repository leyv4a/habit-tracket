"use client";

import { Menu } from "lucide-react";
import { useMobileNav } from "./mobile-nav-context";

export function MobileMenuButton() {
  const { setOpen } = useMobileNav();
  return (
    <button
      onClick={() => setOpen(true)}
      className="md:hidden p-2 -ml-2 rounded-md text-text hover:bg-surface2 shrink-0"
      aria-label="Abrir menú"
    >
      <Menu size={20} />
    </button>
  );
}
