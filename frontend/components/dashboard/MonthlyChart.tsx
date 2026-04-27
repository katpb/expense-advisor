"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { MonthlyTrend } from "@/types/report";
import { formatINR, formatMonth } from "@/lib/utils";

interface Props { data: MonthlyTrend[]; }

export default function MonthlyChart({ data }: Props) {
  const chartData = data.map(d => ({
    month: formatMonth(d.month),
    spend: d.total_spend,
    top: d.top_category,
  }));

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
      <h2 className="text-sm font-semibold text-slate-200 mb-4">Monthly Spending Trend</h2>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 4, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value, _name, props) => [
              formatINR(Number(value)),
              `Spend — top: ${(props as { payload?: { top?: string } }).payload?.top ?? ""}`,
            ]}
            contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#e2e8f0" }}
          />
          <Bar dataKey="spend" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {data.length === 0 && (
        <p className="text-center text-slate-500 text-sm mt-4">No monthly data available.</p>
      )}
    </div>
  );
}
