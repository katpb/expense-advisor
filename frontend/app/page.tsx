"use client";

import { useState, useRef, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnalysisReport } from "@/types/report";

const ACCEPTED_BANKS = ["HSBC Credit Card", "ICICI Credit Card"];

export default function UploadPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) { setError("Please select a PDF file."); return; }

    setError("");
    setLoading(true);

    const form = new FormData();
    form.append("file", file);
    if (password) form.append("password", password);

    try {
      const res = await fetch("http://localhost:8000/api/analyse", {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.detail || "Failed to analyse statement.");
        setLoading(false);
        return;
      }
      const report: AnalysisReport = await res.json();
      sessionStorage.setItem("report", JSON.stringify(report));
      router.push("/dashboard");
    } catch {
      setError("Could not reach the server. Is the backend running on port 8000?");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-700">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-500/10 rounded-2xl mb-4">
            <svg className="w-7 h-7 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Expense Advisor</h1>
          <p className="text-slate-400 text-sm mt-1">Upload your credit card statement to get personalised insights</p>
        </div>

        {/* Supported banks */}
        <div className="flex gap-2 mb-6">
          {ACCEPTED_BANKS.map(b => (
            <span key={b} className="text-xs bg-slate-700 text-slate-300 px-3 py-1 rounded-full">{b}</span>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* File drop zone */}
          <div
            className="border-2 border-dashed border-slate-600 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-500 transition-colors"
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={e => setFile(e.target.files?.[0] ?? null)}
            />
            {file ? (
              <div>
                <p className="text-emerald-400 font-medium text-sm">{file.name}</p>
                <p className="text-slate-500 text-xs mt-1">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div>
                <svg className="w-8 h-8 text-slate-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-slate-400 text-sm">Click to upload PDF statement</p>
                <p className="text-slate-600 text-xs mt-1">Max 20 MB</p>
              </div>
            )}
          </div>

          {/* Password field */}
          <div>
            <label className="block text-sm text-slate-300 mb-1.5">
              PDF Password <span className="text-slate-500">(if protected)</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Leave blank if not protected"
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analysing&hellip;
              </>
            ) : "Analyse Statement"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 mt-6">
          Your file is processed server-side and never stored.
        </p>
      </div>
    </main>
  );
}
