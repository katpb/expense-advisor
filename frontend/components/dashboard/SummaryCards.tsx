import { StatementSummary } from "@/types/report";
import { formatINR } from "@/lib/utils";

interface Props { summary: StatementSummary; }

export default function SummaryCards({ summary }: Props) {
  const period =
    summary.statement_period_from && summary.statement_period_to
      ? `${summary.statement_period_from} → ${summary.statement_period_to}`
      : "Period unavailable";

  const cards = [
    {
      label: "Total Spend",
      value: formatINR(summary.total_debits),
      sub: "Debits this period",
      color: "text-rose-400",
      bg: "bg-rose-500/10",
    },
    {
      label: "Payments / Credits",
      value: formatINR(summary.total_credits),
      sub: "Credits this period",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Net Outstanding",
      value: formatINR(Math.max(0, summary.total_debits - summary.total_credits)),
      sub: "Spend minus payments",
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
  ];

  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500 uppercase tracking-wider">Statement period: {period}</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className={`inline-block px-2 py-0.5 rounded-md text-xs ${c.bg} ${c.color} mb-3`}>
              {c.label}
            </div>
            <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-xs text-slate-500 mt-1">{c.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
