"use client";

import { useState, useCallback } from "react";
import {
  Download, Loader2, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, RefreshCw,
  FileText, FileImage,
} from "lucide-react";
import { TEMPLATES, type FieldConfig } from "@/lib/templates";
import { terbilang, formatDateID } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface SKPFormProps {
  onDocGenerated?: (entry: {
    template: string;
    filename: string;
    timestamp: string;
    noSkp: string;
  }) => void;
}

export default function SKPForm({ onDocGenerated }: SKPFormProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const [outputFormat, setOutputFormat] = useState<"docx" | "pdf">("pdf");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const template = selectedTemplate ? TEMPLATES[selectedTemplate] : null;

  // ── Template selection ───────────────────────────────────────────
  const handleTemplateSelect = (id: string) => {
    setSelectedTemplate(id);
    setFormData({});
    setError(null);
    setSuccess(false);
    // Open all sections by default
    const initial: Record<number, boolean> = {};
    TEMPLATES[id].sections.forEach((_, i) => { initial[i] = true; });
    setOpenSections(initial);
  };

  // ── Field change with auto-terbilang ────────────────────────────
  const handleChange = useCallback(
    (key: string, value: string, field: FieldConfig) => {
      const updates: Record<string, string> = { [key]: value };

      if (field.hasTerbilang && field.type === "number") {
        const num = parseFloat(value.replace(/,/g, ""));
        if (!isNaN(num)) {
          updates[key + "_terbilang"] = terbilang(num);
        }
      }

      setFormData((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  // ── Toggle section ───────────────────────────────────────────────
  const toggleSection = (i: number) =>
    setOpenSections((prev) => ({ ...prev, [i]: !prev[i] }));

  // ── Generate document ────────────────────────────────────────────
  const handleGenerate = async () => {
    if (!selectedTemplate || !template) return;
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Process form data: format dates to Indonesian format
      const processed: Record<string, string> = {};
      for (const [key, value] of Object.entries(formData)) {
        const field = template.sections
          .flatMap((s) => s.fields)
          .find((f) => f.key === key);
        processed[key] = field?.type === "date" ? formatDateID(value) : value;
      }

      const res = await fetch(`${API_URL}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template_type: selectedTemplate, output_format: outputFormat, data: processed }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Terjadi kesalahan" }));
        throw new Error(err.detail ?? "Gagal membuat dokumen");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const cd = res.headers.get("content-disposition");
      const filename = cd?.match(/filename="(.+)"/)?.[1] ?? "SKP.docx";
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccess(true);
      const noSkp =
        processed["no_skp"] || processed["no_SKP"] || "—";
      onDocGenerated?.({
        template: selectedTemplate,
        filename,
        timestamp: new Date().toISOString(),
        noSkp,
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Buat SKP</h1>
        <p className="mt-1 text-slate-400">
          Pilih jenis template lalu isi form di bawah
        </p>
      </div>

      {/* ── Template Selector ───────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Object.values(TEMPLATES).map((t) => {
          const active = selectedTemplate === t.id;
          return (
            <button
              key={t.id}
              onClick={() => handleTemplateSelect(t.id)}
              className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all text-center
                ${active
                  ? "border-white/30 bg-white/10 shadow-lg"
                  : "glass glass-hover border-transparent hover:border-white/15"
                }`}
            >
              {active && (
                <CheckCircle2 size={16} className="absolute top-2 right-2 text-indigo-400" />
              )}
              <div
                className={`p-3 rounded-xl bg-gradient-to-br ${t.gradient} ${active ? "shadow-lg" : "opacity-80"}`}
              >
                <span className="text-xl">{t.emoji}</span>
              </div>
              <span className={`font-semibold text-sm ${active ? "text-white" : "text-slate-300"}`}>
                {t.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Format Toggle ───────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <span className="text-slate-400 text-sm font-medium">Format output:</span>
        <div className="flex glass rounded-xl p-1 gap-1">
          {(["pdf", "docx"] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setOutputFormat(fmt)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all
                ${outputFormat === fmt
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
                }`}
            >
              {fmt === "pdf"
                ? <FileImage size={15} />
                : <FileText size={15} />}
              {fmt.toUpperCase()}
            </button>
          ))}
        </div>
        {outputFormat === "pdf" && (
          <span className="text-xs text-slate-500">
            ⚠ Membutuhkan Microsoft Word atau LibreOffice
          </span>
        )}
      </div>

      {/* ── Form Sections ───────────────────────────────────────── */}
      {template && (
        <div className="space-y-4 animate-slide-up">
          {template.sections.map((section, si) => (
            <div key={si} className="glass rounded-2xl overflow-hidden">
              {/* Section header */}
              <button
                onClick={() => toggleSection(si)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{section.emoji}</span>
                  <span className="font-semibold text-white">{section.title}</span>
                  <span className="text-xs text-slate-500">
                    ({section.fields.length} field)
                  </span>
                </div>
                {openSections[si] ? (
                  <ChevronUp size={18} className="text-slate-400" />
                ) : (
                  <ChevronDown size={18} className="text-slate-400" />
                )}
              </button>

              {/* Section fields */}
              {openSections[si] && (
                <div className="px-5 pb-5 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5">
                  {section.fields.map((field) => (
                    <div
                      key={field.key}
                      className={field.type === "textarea" ? "md:col-span-2" : ""}
                    >
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">
                        {field.label}
                        {field.hint && (
                          <span className="ml-1 text-xs text-slate-500 font-normal">
                            ({field.hint})
                          </span>
                        )}
                      </label>

                      {field.type === "select" ? (
                        <select
                          value={formData[field.key] ?? ""}
                          onChange={(e) => handleChange(field.key, e.target.value, field)}
                          className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/15
                            text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50
                            focus:border-indigo-500/50 transition-colors appearance-none"
                        >
                          <option value="" disabled className="bg-slate-800">
                            — Pilih —
                          </option>
                          {field.options?.map((o) => (
                            <option key={o.value} value={o.value} className="bg-slate-800">
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : field.type === "textarea" ? (
                        <textarea
                          rows={3}
                          value={formData[field.key] ?? ""}
                          onChange={(e) => handleChange(field.key, e.target.value, field)}
                          placeholder={field.placeholder}
                          className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/15
                            text-white placeholder-slate-500 focus:outline-none focus:ring-2
                            focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-colors resize-none"
                        />
                      ) : (
                        <input
                          type={field.type === "number" ? "text" : field.type}
                          inputMode={field.type === "number" ? "numeric" : undefined}
                          value={formData[field.key] ?? ""}
                          onChange={(e) => handleChange(field.key, e.target.value, field)}
                          placeholder={field.placeholder}
                          className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/15
                            text-white placeholder-slate-500 focus:outline-none focus:ring-2
                            focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-colors"
                        />
                      )}

                      {/* Auto-terbilang preview */}
                      {field.hasTerbilang && formData[field.key] && (
                        <p className="mt-1 text-xs text-indigo-400">
                          ✦{" "}
                          {terbilang(
                            parseFloat(String(formData[field.key]).replace(/,/g, ""))
                          )}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* ── Status messages ──────────────────────────────────── */}
          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Gagal membuat dokumen</p>
                <p className="text-sm text-red-400 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
              <CheckCircle2 size={18} />
              <p className="font-medium">Dokumen berhasil dibuat dan diunduh!</p>
            </div>
          )}

          {/* ── Action buttons ───────────────────────────────────── */}
          <div className="flex gap-3 pt-2">
            {success && (
              <button
                onClick={() => { setFormData({}); setSuccess(false); }}
                className="flex items-center gap-2 px-5 py-3 rounded-xl glass glass-hover text-slate-300 hover:text-white transition-colors font-medium"
              >
                <RefreshCw size={16} />
                Buat Baru
              </button>
            )}
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-3 py-3.5 rounded-xl
                bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500
                disabled:opacity-60 disabled:cursor-not-allowed transition-all
                text-white font-semibold text-base shadow-lg shadow-indigo-900/40"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Membuat dokumen...
                </>
              ) : (
                <>
                  <Download size={20} />
                  Generate &amp; Download SKP
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!template && (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-4xl mb-4">☝️</p>
          <p className="text-white font-medium text-lg">Pilih template terlebih dahulu</p>
          <p className="text-slate-400 text-sm mt-2">
            Klik salah satu template di atas untuk memulai pengisian form
          </p>
        </div>
      )}
    </div>
  );
}
