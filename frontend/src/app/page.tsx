"use client";

import { useState } from "react";
import {
  LayoutDashboard, FilePlus, History, Settings, Menu, X, FileText, Sparkles,
} from "lucide-react";
import Dashboard from "@/components/Dashboard";
import SKPForm from "@/components/SKPForm";

type View = "dashboard" | "create" | "history";

interface HistoryEntry {
  template: string;
  filename: string;
  timestamp: string;
  noSkp: string;
}

const NAV = [
  { id: "dashboard", label: "Dashboard",  icon: LayoutDashboard },
  { id: "create",    label: "Buat SKP",   icon: FilePlus },
  { id: "history",   label: "Riwayat",    icon: History },
] as const;

export default function Page() {
  const [view, setView] = useState<View>("dashboard");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleDocGenerated = (entry: HistoryEntry) => {
    setHistory((prev) => [entry, ...prev]);
  };

  const navigate = (v: string) => {
    setView(v as View);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex">
      {/* ── Mobile overlay ─────────────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ────────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 flex flex-col border-r border-white/8
          bg-slate-950/80 backdrop-blur-xl transition-transform duration-300
          lg:translate-x-0 lg:static lg:z-auto
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Logo */}
        <div className="px-5 py-6 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-white text-sm leading-tight">Glad2Glow</p>
              <p className="text-xs text-slate-400 leading-tight">SKP Generator</p>
            </div>
          </div>
          {/* Mobile close */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-5 right-4 lg:hidden text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                  ${active
                    ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
              >
                <Icon size={18} className={active ? "text-indigo-400" : ""} />
                {label}
                {id === "history" && history.length > 0 && (
                  <span className="ml-auto text-xs bg-indigo-600 text-white rounded-full px-2 py-0.5">
                    {history.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/8">
          <p className="text-xs text-slate-600 text-center">
            PT Suntone Wisdom Indonesia
          </p>
        </div>
      </aside>

      {/* ── Main content ───────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-white/8 bg-slate-950/60 backdrop-blur-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-indigo-400" />
            <span className="font-semibold text-white text-sm">SKP Generator</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            {view === "dashboard" && (
              <Dashboard onNavigate={navigate} history={history} />
            )}
            {view === "create" && (
              <SKPForm onDocGenerated={handleDocGenerated} />
            )}
            {view === "history" && (
              <HistoryView history={history} onNavigate={navigate} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

// ── History view ─────────────────────────────────────────────────
function HistoryView({
  history,
  onNavigate,
}: {
  history: HistoryEntry[];
  onNavigate: (v: string) => void;
}) {
  const TEMPLATE_META: Record<string, { emoji: string; gradient: string; name: string }> = {
    general: { emoji: "📋", gradient: "from-violet-600 to-indigo-600", name: "General" },
    event:   { emoji: "🎪", gradient: "from-pink-600 to-rose-600",     name: "Event" },
    listing: { emoji: "📝", gradient: "from-emerald-600 to-teal-600",  name: "Listing" },
    rental:  { emoji: "🏪", gradient: "from-amber-500 to-orange-600",  name: "Rental" },
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Riwayat</h1>
        <p className="mt-1 text-slate-400">
          {history.length} dokumen telah dibuat dalam sesi ini
        </p>
      </div>

      {history.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <FileText size={40} className="mx-auto text-slate-600 mb-4" />
          <p className="text-white font-medium text-lg">Belum ada riwayat</p>
          <p className="text-slate-400 text-sm mt-2 mb-6">
            Dokumen yang dibuat akan muncul di sini
          </p>
          <button
            onClick={() => onNavigate("create")}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium hover:from-indigo-500 hover:to-violet-500 transition-all"
          >
            Buat SKP Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((h, i) => {
            const meta = TEMPLATE_META[h.template];
            return (
              <div key={i} className="glass rounded-xl px-5 py-4 flex items-center gap-4">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${meta?.gradient ?? "from-slate-600 to-slate-700"}`}>
                  <span className="text-lg">{meta?.emoji ?? "📄"}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{h.filename}</p>
                  <p className="text-slate-400 text-sm">
                    No. SKP: {h.noSkp} &middot;{" "}
                    {new Date(h.timestamp).toLocaleString("id-ID")}
                  </p>
                </div>
                <span
                  className={`flex-shrink-0 text-xs px-3 py-1 rounded-full bg-gradient-to-r ${meta?.gradient ?? "from-slate-600 to-slate-700"} text-white font-medium`}
                >
                  {meta?.name ?? h.template}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
