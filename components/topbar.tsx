import { MobileMenuButton } from "./mobile-menu-button";

export function Topbar({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 sm:px-7 py-4 sm:py-5 border-b border-borderSoft">
      <div className="flex items-center gap-2 min-w-0">
        <MobileMenuButton />
        <div className="min-w-0">
          <div className="text-[17px] sm:text-[19px] font-bold tracking-tight truncate">
            {title}
          </div>
          <div className="text-[11.5px] sm:text-[12.5px] text-muted mt-0.5 truncate">
            {subtitle}
          </div>
        </div>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
}
