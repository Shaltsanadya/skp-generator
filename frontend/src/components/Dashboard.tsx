"use client";

import { FileText, TrendingUp, Clock, Download, Plus, ChevronRight } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";

interface HistoryEntry {
  template: string;
  filename: string;
  timestamp: string;
  noSkp: string;
}

interface DashboardProps {
  onNavigate: (view: string) => void;
  history: HistoryEntry[];
}

export default function Dashboard({ onNavigate, history }: DashboardProps) {
  const counts = Object.keys(TEMPLATES).reduce<Record<string, number>>((acc, k) => {
    acc[k] = history.filter((h) => h.template === k).length;
    return acc;
  }, {});

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Selamat Datang 👋
        </h1>
        <p className="mt-1 text-slate-400">
          Platform pengisian Surat Kesepakatan Program Glad2Glow
        </p>
      </div>

      {/* Quick Action */}
      <button
        onClick={() => onNavigate("create")}
        className="w-full flex items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-900/40 group"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-xl">
            <Plus size={22} className="text-white" />
          </div>
          <div className="text-left">
            <p className="font-semibold text-white text-lg">Buat SKP Baru</p>
            <p className="text-indigo-200 text-sm">Pilih template dan isi form sekarang</p>
          </div>
        </div>
        <ChevronRight size={20} className="text-white/70 group-hover:translate-x-1 transition-transform" />
      </button>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.values(TEMPLATES).map((t) => (
          <div key={t.id} className="glass rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl">{t.emoji}</span>
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                {t.name}
              </span>
            </div>
            <p className="text-3xl font-bold text-white">{counts[t.id] ?? 0}</p>
            <p className="text-xs text-slate-400">dokumen dibuat</p>
          </div>
        ))}
      </div>

      {/* Template Cards */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
          <FileText size={18} className="text-indigo-400" />
          Pilih Template
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.values(TEMPLATES).map((t) => (
            <button
              key={t.id}
              onClick={() => onNavigate("create")}
              className="glass glass-hover rounded-2xl p-5 text-left transition-all group hover:border-white/20"
            >
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${t.gradient} mb-3`}>
                <span className="text-xl">{t.emoji}</span>
              </div>
              <h3 className="font-semibold text-white text-base mb-1">{t.name}</h3>
              <p className="text-slate-400 text-sm">{t.description}</p>
              <div className="mt-3 flex items-center gap-1 text-indigo-400 text-xs font-medium group-hover:text-indigo-300">
                <span>Buat sekarang</span>
                <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* History */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
          <Clock size={18} className="text-indigo-400" />
          Riwayat Terbaru
        </h2>
        {history.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <Download size={32} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400">Belum ada dokumen yang dibuat</p>
            <p className="text-slate-500 text-sm mt-1">
              Buat SKP pertama Anda sekarang
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {history.slice(0, 5).map((h, i) => {
              const tmpl = TEMPLATES[h.template];
              return (
                <div key={i} className="glass rounded-xl px-4 py-3 flex items-center gap-4">
                  <span className="text-xl flex-shrink-0">{tmpl?.emoji ?? "📄"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{h.filename}</p>
                    <p className="text-slate-400 text-xs">
                      {new Date(h.timestamp).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${tmpl?.gradient ?? "from-slate-600 to-slate-700"} text-white font-medium`}>
                    {tmpl?.name ?? h.template}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
