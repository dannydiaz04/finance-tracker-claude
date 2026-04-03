"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Papa from "papaparse";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  X,
  ArrowRight,
  Loader2,
} from "lucide-react";
import type { ImportResult } from "@/lib/data/types";
import { formatCurrency } from "@/lib/formatters";

type Step = "upload" | "mapping" | "preview" | "importing" | "results";

const KNOWN_COLUMN_PATTERNS: Record<string, RegExp> = {
  date: /date|trans.*date|posted/i,
  description: /desc|narr|memo|detail|merchant/i,
  amount: /amount|value|sum|total/i,
  balance: /balance|running|available/i,
  posted_date: /post.*date|settle/i,
};

export default function ImportPage() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [rawData, setRawData] = useState<Record<string, string>[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [isDragging, setIsDragging] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Record<string, string>[];
        const cols = results.meta.fields ?? [];
        setRawData(data);
        setHeaders(cols);

        const autoMap: Record<string, string> = {};
        for (const [field, pattern] of Object.entries(KNOWN_COLUMN_PATTERNS)) {
          const match = cols.find((c) => pattern.test(c));
          if (match) autoMap[field] = match;
        }
        setMapping(autoMap);
        setStep("mapping");
      },
    });
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f?.name.endsWith(".csv")) handleFile(f);
    },
    [handleFile]
  );

  const handleImport = async () => {
    setStep("importing");
    setImporting(true);
    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions: rawData, columnMapping: mapping }),
      });
      const result: ImportResult = await res.json();
      setImportResult(result);
      setStep("results");
    } catch {
      setImportResult({
        total_rows: rawData.length,
        imported: 0,
        duplicates: 0,
        categorized: 0,
        needs_review: 0,
        errors: ["Failed to import. Please try again."],
      });
      setStep("results");
    } finally {
      setImporting(false);
    }
  };

  const reset = () => {
    setStep("upload");
    setFile(null);
    setRawData([]);
    setHeaders([]);
    setMapping({});
    setImportResult(null);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-white mb-1">Import Transactions</h1>
        <p className="text-sm text-zinc-500">Upload a CSV from your bank statement</p>
      </motion.div>

      <div className="flex items-center gap-2 mb-4">
        {(["upload", "mapping", "preview", "results"] as const).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            {i > 0 && <div className="w-8 h-px bg-white/10" />}
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono ${
                step === s || (["mapping", "preview", "importing", "results"].indexOf(step) >= i)
                  ? "bg-flux-cyan/20 text-flux-cyan"
                  : "bg-white/5 text-zinc-600"
              }`}
            >
              {i + 1}
            </div>
            <span
              className={`text-xs ${
                step === s ? "text-zinc-300" : "text-zinc-600"
              } capitalize hidden sm:inline`}
            >
              {s}
            </span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === "upload" && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`glass rounded-2xl p-16 text-center cursor-pointer transition-all duration-300 border-2 border-dashed ${
                isDragging
                  ? "border-flux-cyan/40 bg-flux-cyan/5"
                  : "border-white/[0.06] hover:border-white/[0.12]"
              }`}
            >
              <Upload
                className={`w-12 h-12 mx-auto mb-4 ${
                  isDragging ? "text-flux-cyan" : "text-zinc-600"
                }`}
              />
              <p className="text-sm text-zinc-300 mb-1">
                Drop your CSV here or click to browse
              </p>
              <p className="text-xs text-zinc-600">
                Supports bank statement CSV exports
              </p>
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
            </div>
          </motion.div>
        )}

        {step === "mapping" && (
          <motion.div
            key="mapping"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="glass rounded-xl p-4 flex items-center gap-3">
              <FileSpreadsheet className="w-5 h-5 text-flux-cyan shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-zinc-200">{file?.name}</p>
                <p className="text-xs text-zinc-500">{rawData.length} rows found</p>
              </div>
              <button onClick={reset} className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-white/5 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="glass rounded-xl p-5">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-4">
                Column Mapping
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {["date", "description", "amount", "balance", "posted_date"].map((field) => (
                  <div key={field}>
                    <label className="text-xs text-zinc-400 capitalize block mb-1.5">
                      {field.replace("_", " ")}
                      {field !== "balance" && field !== "posted_date" && (
                        <span className="text-flux-red ml-1">*</span>
                      )}
                    </label>
                    <select
                      value={mapping[field] ?? ""}
                      onChange={(e) =>
                        setMapping({ ...mapping, [field]: e.target.value })
                      }
                      className="w-full h-9 px-3 rounded-lg bg-white/5 border border-white/[0.06] text-sm text-zinc-300 focus:outline-none focus:border-flux-cyan/30"
                    >
                      <option value="">— Select column —</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <button onClick={reset} className="h-9 px-4 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 cursor-pointer">
                Back
              </button>
              <button
                onClick={() => setStep("preview")}
                disabled={!mapping.date || !mapping.description || !mapping.amount}
                className="h-9 px-5 rounded-lg bg-flux-cyan/10 text-flux-cyan text-sm font-medium hover:bg-flux-cyan/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer transition-colors"
              >
                Preview
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === "preview" && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="glass rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      <th className="text-left px-4 py-2.5 text-zinc-500 font-medium">Date</th>
                      <th className="text-left px-4 py-2.5 text-zinc-500 font-medium">Description</th>
                      <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rawData.slice(0, 10).map((row, i) => (
                      <tr key={i} className="border-b border-white/[0.03]">
                        <td className="px-4 py-2 font-mono text-zinc-400">
                          {row[mapping.date]}
                        </td>
                        <td className="px-4 py-2 text-zinc-300 truncate max-w-[300px]">
                          {row[mapping.description]}
                        </td>
                        <td className="px-4 py-2 text-right font-mono">
                          <span className={parseFloat(row[mapping.amount]) >= 0 ? "text-flux-green" : "text-zinc-300"}>
                            {row[mapping.amount]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rawData.length > 10 && (
                <div className="px-4 py-2 text-center text-[10px] text-zinc-600 border-t border-white/[0.03]">
                  ... and {rawData.length - 10} more rows
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep("mapping")} className="h-9 px-4 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 cursor-pointer">
                Back
              </button>
              <button
                onClick={handleImport}
                className="h-9 px-5 rounded-lg bg-flux-cyan text-flux-bg text-sm font-semibold hover:bg-flux-cyan/90 flex items-center gap-2 cursor-pointer transition-colors"
              >
                Import {rawData.length} Transactions
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === "importing" && (
          <motion.div
            key="importing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-xl p-16 text-center"
          >
            <Loader2 className="w-10 h-10 mx-auto mb-4 text-flux-cyan animate-spin" />
            <p className="text-sm text-zinc-300">Importing and categorizing...</p>
            <p className="text-xs text-zinc-500 mt-1">This may take a moment</p>
          </motion.div>
        )}

        {step === "results" && importResult && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="glass rounded-xl p-6 text-center">
              {importResult.errors.length === 0 ? (
                <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-flux-green" />
              ) : (
                <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-flux-red" />
              )}
              <h2 className="text-lg font-semibold text-white mb-4">
                Import Complete
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <Stat label="Total Rows" value={importResult.total_rows.toString()} />
                <Stat label="Imported" value={importResult.imported.toString()} color="#00ff88" />
                <Stat label="Duplicates" value={importResult.duplicates.toString()} color="#fbbf24" />
                <Stat label="Categorized" value={importResult.categorized.toString()} color="#00f0ff" />
              </div>

              {importResult.needs_review > 0 && (
                <p className="mt-4 text-xs text-zinc-500">
                  {importResult.needs_review} transactions need manual review
                </p>
              )}
            </div>

            <div className="flex justify-center">
              <button
                onClick={reset}
                className="h-9 px-5 rounded-lg bg-white/5 text-zinc-300 text-sm hover:bg-white/10 cursor-pointer transition-colors"
              >
                Import Another File
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <p className="text-2xl font-mono font-bold" style={{ color: color ?? "#e4e4e7" }}>
        {value}
      </p>
      <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">
        {label}
      </p>
    </div>
  );
}
