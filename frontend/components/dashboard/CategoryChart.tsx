"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { SpendingByCategory } from "@/types/report";
import { formatINR } from "@/lib/utils";

const COLORS = [
  "#10b981", "#3b82f6", "#f59e0b", "#ef4444",
  "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16",
  "#f97316", "#6366f1", "#14b8a6", "#e11d48",
];

interface Props { data: SpendingByCategory[]; }

export default function CategoryChart({ data }: Props) {
  const chartData = data.map((d, i) => ({
    name: d.category,
    value: d.total,
    percentage: d.percentage,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
      <h2 className="text-sm font-semibold text-slate-200 mb-4">Spending by Category</h2>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [formatINR(Number(value)), "Amount"]}
            contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#e2e8f0" }}
          />
          <Legend
            formatter={(value) => <span className="text-xs text-slate-400">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Category list */}
      <div className="mt-2 space-y-2">
        {data.slice(0, 5).map((d, i) => (
          <div key={d.category} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="text-xs text-slate-400 flex-1 truncate">{d.category}</span>
            <span className="text-xs text-slate-300 font-medium">{formatINR(d.total)}</span>
            <span className="text-xs text-slate-500 w-10 text-right">{d.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
