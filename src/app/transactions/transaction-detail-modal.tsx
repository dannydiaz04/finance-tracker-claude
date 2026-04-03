"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Tag, Calendar, DollarSign, Building2, Layers } from "lucide-react";
import type { Transaction } from "@/lib/data/types";
import { formatCurrency, formatDateFull } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categorizer/rules";

interface Props {
  transaction: Transaction;
  onClose: () => void;
}

export function TransactionDetailModal({ transaction, onClose }: Props) {
  const t = transaction;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative glass rounded-2xl p-6 w-full max-w-lg mx-4 max-h-[85vh] overflow-y-auto border border-white/10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white mb-1">
              {t.merchant_clean}
            </h2>
            <p className="text-xs text-zinc-500">{t.description_raw}</p>
          </div>

          <div
            className={`text-3xl font-mono font-bold mb-6 ${
              t.amount >= 0 ? "text-flux-green text-glow-green" : "text-white"
            }`}
          >
            {t.amount >= 0 ? "+" : ""}
            {formatCurrency(t.amount)}
          </div>

          <div className="space-y-4">
            <DetailRow icon={Calendar} label="Date" value={formatDateFull(t.date)} />
            <DetailRow icon={Calendar} label="Posted" value={formatDateFull(t.posted_date)} />
            <DetailRow icon={Building2} label="Source" value={t.source.replace("_", " ")} />
            <DetailRow icon={DollarSign} label="Type" value={t.transaction_type} />
            <DetailRow icon={DollarSign} label="Balance After" value={formatCurrency(t.balance_after)} />

            <div className="border-t border-white/[0.06] pt-4">
              <div className="flex items-start gap-3">
                <Layers className="w-4 h-4 text-zinc-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-zinc-500 mb-1.5">Category Path</p>
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2 py-0.5 rounded text-xs font-medium"
                      style={{
                        backgroundColor: `${CATEGORY_COLORS[t.category_l1] ?? "#71717a"}20`,
                        color: CATEGORY_COLORS[t.category_l1] ?? "#71717a",
                      }}
                    >
                      {t.category_l1}
                    </span>
                    <span className="text-zinc-600">/</span>
                    <span className="text-xs text-zinc-400">{t.category_l2}</span>
                    <span className="text-zinc-600">/</span>
                    <span className="text-xs text-zinc-500">{t.category_l3}</span>
                  </div>
                </div>
              </div>
            </div>

            <DetailRow icon={Tag} label="Method" value={t.categorization_method} />
            <DetailRow
              icon={Tag}
              label="Confidence"
              value={`${(t.confidence_score * 100).toFixed(0)}%`}
            />

            {t.is_recurring && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-flux-cyan/5 border border-flux-cyan/10">
                <div className="w-2 h-2 rounded-full bg-flux-cyan animate-pulse" />
                <span className="text-xs text-flux-cyan font-medium">Recurring charge</span>
              </div>
            )}

            {t.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {t.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-zinc-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-zinc-500 shrink-0" />
      <div className="flex items-center justify-between flex-1">
        <span className="text-xs text-zinc-500">{label}</span>
        <span className="text-sm text-zinc-300 capitalize">{value}</span>
      </div>
    </div>
  );
}
