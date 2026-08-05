"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";

export function HabitBarChart({
  data,
}: {
  data: { name: string; days: number; color: string }[];
}) {
  return (
    <div className="h-[190px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 14, left: 0, bottom: 0 }}
        >
          <CartesianGrid stroke="rgb(var(--border-soft))" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 7]}
            tick={{ fill: "rgb(var(--text-muted))", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={90}
            tick={{ fill: "rgb(var(--text-muted))", fontSize: 10 }}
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
            formatter={(v: number) => [`${v} días`, "Completado"]}
          />
          <Bar dataKey="days" radius={[0, 4, 4, 0]} maxBarSize={16}>
            {data.map((d, i) => (
              <Cell key={i} fill="rgb(var(--ink))" />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
