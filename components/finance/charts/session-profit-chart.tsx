"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";

export function SessionProfitChart({
  data,
}: {
  data: { label: string; profit: number; profitPerHour: number | null }[];
}) {
  if (data.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-[12.5px] text-muted">
        Sin jornadas finalizadas todavía.
      </div>
    );
  }
  return (
    <div className="h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="rgb(var(--border-soft))" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "rgb(var(--text-muted))", fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "rgb(var(--text-muted))", fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--border))", borderRadius: 8, fontSize: 12 }}
          />
          <Line type="monotone" dataKey="profit" name="Ganancia" stroke="rgb(var(--ink))" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
