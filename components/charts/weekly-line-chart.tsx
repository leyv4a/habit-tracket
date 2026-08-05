"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

export function WeeklyLineChart({
  data,
}: {
  data: { day: string; pct: number }[];
}) {
  return (
    <div className="h-[190px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="fillPct" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity={0.22} />
              <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgb(var(--border-soft))" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fill: "rgb(var(--text-muted))", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "rgb(var(--text-muted))", fontSize: 10 }}
            tickFormatter={(v) => `${v}%`}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "rgb(var(--surface))",
              border: "1px solid rgb(var(--border))",
              borderRadius: 8,
              fontSize: 12,
            }}
            formatter={(v: number) => [`${v}%`, "Cumplimiento"]}
          />
          <Area
            type="monotone"
            dataKey="pct"
            stroke="rgb(var(--ink))"
            strokeWidth={2}
            fill="url(#fillPct)"
            dot={{ r: 3, fill: "rgb(var(--ink))" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
