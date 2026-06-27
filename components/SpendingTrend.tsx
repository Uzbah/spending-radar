"use client";

import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, Cell } from "recharts";
import type { DayPoint } from "../lib/insights/healthScore";
import { dayLabel, pkr } from "../lib/format";

export default function SpendingTrend({ data }: { data: DayPoint[] }) {
  const max = Math.max(...data.map((d) => d.amount), 1);
  // Show weekly-ish ticks to avoid clutter on a full month.
  const tickEvery = Math.ceil(data.length / 6);

  return (
    <div style={{ width: "100%", height: 150 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="date"
            tickFormatter={(d, i) => (i % tickEvery === 0 ? dayLabel(d) : "")}
            tick={{ fill: "var(--faint)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval={0}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            contentStyle={{
              background: "var(--card-2)",
              border: "1px solid var(--line)",
              borderRadius: 12,
              color: "var(--text)",
              fontSize: 13,
            }}
            labelFormatter={(d) => dayLabel(d as string)}
            formatter={(v: number) => [pkr(v), "Spent"]}
          />
          <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.amount >= max * 0.85 ? "var(--pink)" : "var(--violet)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
