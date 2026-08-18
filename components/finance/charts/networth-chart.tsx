"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";
import { NetWorthPoint } from "@/lib/finance-types";

export function NetWorthChart({ data }: { data: NetWorthPoint[] }) {
  if (data.length < 2) {
    return (
      <div className="h-[200px] flex items-center justify-center text-[12.5px] text-muted text-center px-4">
        Visita esta página en distintos días para ver la evolución de tu patrimonio.
      </div>
    );
  }
  const chartData = data.map((d) => ({ date: d.date.slice(5), value: d.netWorth }));
  return (
    <div className="h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="fillNetWorth" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity={0.22} />
              <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgb(var(--border-soft))" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: "rgb(var(--text-muted))", fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "rgb(var(--text-muted))", fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--border))", borderRadius: 8, fontSize: 12 }}
          />
          <Area type="monotone" dataKey="value" stroke="rgb(var(--ink))" strokeWidth={2} fill="url(#fillNetWorth)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
