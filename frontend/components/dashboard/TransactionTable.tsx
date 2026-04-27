"use client";

import { useState } from "react";
import { Transaction } from "@/types/report";
import { formatINR } from "@/lib/utils";

interface Props { transactions: Transaction[]; }

const CATEGORY_COLORS: Record<string, string> = {
  "Food & Dining": "bg-orange-500/10 text-orange-400",
  "Groceries": "bg-green-500/10 text-green-400",
  "Fuel & Transport": "bg-blue-500/10 text-blue-400",
  "Shopping": "bg-purple-500/10 text-purple-400",
  "Travel & Hotels": "bg-cyan-500/10 text-cyan-400",
  "Entertainment": "bg-pink-500/10 text-pink-400",
  "Utilities & Bills": "bg-yellow-500/10 text-yellow-400",
  "Healthcare": "bg-teal-500/10 text-teal-400",
  "Insurance & Investments": "bg-emerald-500/10 text-emerald-400",
  "EMI & Loan Repayment": "bg-red-500/10 text-red-400",
  "Education": "bg-indigo-500/10 text-indigo-400",
  "Transfers & Payments": "bg-slate-500/10 text-slate-400",
  "Others": "bg-slate-600/10 text-slate-500",
};

export default function TransactionTable({ transactions }: Props) {
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  const categories = ["All", ...Array.from(new Set(transactions.map(t => t.category))).sort()];
  const debitsOnly = transactions.filter(t => t.amount > 0);

  const filtered = debitsOnly.filter(t => {
    const matchSearch = t.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || t.category === filterCat;
    return matchSearch && matchCat;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search transactions…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
        <select
          value={filterCat}
          onChange={e => { setFilterCat(e.target.value); setPage(1); }}
          className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
        >
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <p className="text-xs text-slate-500">{filtered.length} transactions · showing debits only</p>

      {/* Table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-left">
              <th className="px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Description</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Category</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((t, i) => (
              <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                <td className="px-4 py-3 text-slate-400 whitespace-nowrap text-xs">{t.date}</td>
                <td className="px-4 py-3 text-slate-200 max-w-xs truncate">{t.description}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${CATEGORY_COLORS[t.category] ?? "bg-slate-700 text-slate-400"}`}>
                    {t.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium text-rose-400">{formatINR(t.amount)}</td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">No transactions match your filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 text-sm bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-white disabled:opacity-40 transition-colors"
          >
            ← Prev
          </button>
          <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 text-sm bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-white disabled:opacity-40 transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
