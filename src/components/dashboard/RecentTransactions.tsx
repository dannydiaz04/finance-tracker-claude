"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import Link from "next/link";
import type { Transaction } from "@/lib/data/types";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categorizer/rules";

interface Props {
  transactions: Transaction[];
}

export function RecentTransactions({ transactions }: Props) {
  const [search, setSearch] = useState("");

  const filtered = transactions.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      t.merchant_clean.toLowerCase().includes(q) ||
      t.category_l1.toLowerCase().includes(q) ||
      t.description_raw.toLowerCase().includes(q)
    );
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="glass rounded-xl p-5 glass-hover transition-all duration-300 col-span-full"
    >
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
          Recent Transactions
        </p>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="h-7 pl-8 pr-3 rounded-md bg-white/5 border border-white/[0.06] text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-flux-cyan/30 w-48 transition-colors"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="text-left py-2 text-zinc-500 font-medium">Date</th>
              <th className="text-left py-2 text-zinc-500 font-medium">Merchant</th>
              <th className="text-left py-2 text-zinc-500 font-medium">Category</th>
              <th className="text-right py-2 text-zinc-500 font-medium">Amount</th>
              <th className="text-right py-2 text-zinc-500 font-medium">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 10).map((txn, i) => (
              <motion.tr
                key={txn.transaction_id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 + i * 0.03 }}
                className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
              >
                <td className="py-2.5 text-zinc-400 font-mono">
                  {formatDate(txn.date)}
                </td>
                <td className="py-2.5">
                  <span className="text-zinc-200">{txn.merchant_clean}</span>
                </td>
                <td className="py-2.5">
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                    style={{
                      backgroundColor: `${CATEGORY_COLORS[txn.category_l1] ?? "#71717a"}15`,
                      color: CATEGORY_COLORS[txn.category_l1] ?? "#71717a",
                    }}
                  >
                    {txn.category_l1}
                    <span className="text-zinc-600">/ {txn.category_l2}</span>
                  </span>
                </td>
                <td className={`py-2.5 text-right font-mono font-medium ${
                  txn.amount >= 0 ? "text-flux-green" : "text-zinc-300"
                }`}>
                  {txn.amount >= 0 ? "+" : ""}
                  {formatCurrency(txn.amount)}
                </td>
                <td className="py-2.5 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <div className="w-12 h-1 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${txn.confidence_score * 100}%`,
                          backgroundColor:
                            txn.confidence_score >= 0.9
                              ? "#00ff88"
                              : txn.confidence_score >= 0.7
                                ? "#fbbf24"
                                : "#ff3366",
                        }}
                      />
                    </div>
                    <span className="text-zinc-500 font-mono w-7 text-right">
                      {(txn.confidence_score * 100).toFixed(0)}%
                    </span>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 text-center">
        <Link
          href="/transactions"
          className="text-xs text-flux-cyan/70 hover:text-flux-cyan transition-colors"
        >
          View all transactions
        </Link>
      </div>
    </motion.div>
  );
}
