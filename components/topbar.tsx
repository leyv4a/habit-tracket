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
    <div className="flex items-center justify-between px-7 py-5 border-b border-borderSoft">
      <div>
        <div className="text-[19px] font-bold tracking-tight">{title}</div>
        <div className="text-[12.5px] text-muted mt-0.5">{subtitle}</div>
      </div>
      {action}
    </div>
  );
}
