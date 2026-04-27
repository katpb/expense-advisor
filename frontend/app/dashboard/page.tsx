"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnalysisReport } from "@/types/report";
import SummaryCards from "@/components/dashboard/SummaryCards";
import CategoryChart from "@/components/dashboard/CategoryChart";
import MonthlyChart from "@/components/dashboard/MonthlyChart";
import TransactionTable from "@/components/dashboard/TransactionTable";
import RecommendationsList from "@/components/dashboard/RecommendationsList";

export default function DashboardPage() {
  const router = useRouter();
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "transactions" | "advice">("overview");

  useEffect(() => {
    const stored = sessionStorage.getItem("report");
    if (!stored) { router.push("/"); return; }
    setReport(JSON.parse(stored));
  }, [router]);

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "transactions", label: `Transactions (${report.transactions.length})` },
    { id: "advice", label: `Advice (${report.recommendations.length})` },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Top bar */}
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <span className="font-semibold text-white">Expense Advisor</span>
        </div>
        <div className="flex items-center gap-4">
          {report.summary.card_holder && (
            <span className="text-sm text-slate-400">{report.summary.card_holder}</span>
          )}
          <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">
            {report.summary.bank} Credit Card
          </span>
          <button
            onClick={() => router.push("/")}
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            ← Upload another
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-slate-800 px-6">
        <nav className="flex gap-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-slate-400 hover:text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {activeTab === "overview" && (
          <>
            <SummaryCards summary={report.summary} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CategoryChart data={report.by_category} />
              <MonthlyChart data={report.monthly_trends} />
            </div>
          </>
        )}
        {activeTab === "transactions" && (
          <TransactionTable transactions={report.transactions} />
        )}
        {activeTab === "advice" && (
          <RecommendationsList recommendations={report.recommendations} />
        )}
      </main>
    </div>
  );
}
