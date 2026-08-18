"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

export function CategoryPieChart({
  data,
}: {
  data: { name: string; amount: number; color: string }[];
}) {
  if (data.length === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center text-[12.5px] text-muted">
        Sin gastos este mes todavía.
      </div>
    );
  }
  return (
    <div className="h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="amount" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--border))", borderRadius: 8, fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 10.5 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
