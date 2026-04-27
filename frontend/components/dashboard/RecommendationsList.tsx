import { Recommendation } from "@/types/report";

interface Props { recommendations: Recommendation[]; }

const TYPE_STYLES: Record<string, { border: string; badge: string; icon: string }> = {
  warning: {
    border: "border-rose-500/30",
    badge: "bg-rose-500/10 text-rose-400",
    icon: "⚠",
  },
  action: {
    border: "border-emerald-500/30",
    badge: "bg-emerald-500/10 text-emerald-400",
    icon: "→",
  },
  tip: {
    border: "border-blue-500/30",
    badge: "bg-blue-500/10 text-blue-400",
    icon: "💡",
  },
};

export default function RecommendationsList({ recommendations }: Props) {
  return (
    <div className="space-y-4 max-w-3xl">
      <p className="text-sm text-slate-400">
        {recommendations.length} personalised recommendations based on your statement
      </p>
      {recommendations.map((rec, i) => {
        const style = TYPE_STYLES[rec.type] ?? TYPE_STYLES.tip;
        return (
          <div key={i} className={`bg-slate-800 rounded-xl border ${style.border} p-5`}>
            <div className="flex items-start gap-3">
              <span className={`text-sm px-2 py-0.5 rounded-full mt-0.5 ${style.badge}`}>
                {style.icon} {rec.type.charAt(0).toUpperCase() + rec.type.slice(1)}
              </span>
              <div>
                <p className="font-semibold text-slate-100 text-sm">{rec.title}</p>
                <p className="text-slate-400 text-sm mt-1 leading-relaxed">{rec.detail}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
