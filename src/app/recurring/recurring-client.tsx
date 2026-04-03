"use client";

import { motion } from "framer-motion";
import { RefreshCw, Calendar, DollarSign, TrendingDown } from "lucide-react";
import type { RecurringCharge } from "@/lib/data/types";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categorizer/rules";

interface Props {
  charges: RecurringCharge[];
}

export function RecurringClient({ charges }: Props) {
  const totalMonthly = charges
    .filter((c) => c.is_active)
    .reduce((s, c) => s + c.amount, 0);
  const totalAnnual = totalMonthly * 12;
  const activeCount = charges.filter((c) => c.is_active).length;

  const byCategory = new Map<string, number>();
  for (const c of charges) {
    if (c.is_active) {
      byCategory.set(c.category_l1, (byCategory.get(c.category_l1) ?? 0) + c.amount);
    }
  }
  const categoryBreakdown = Array.from(byCategory.entries())
    .sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-white mb-1">
          Recurring Charges
        </h1>
        <p className="text-sm text-zinc-500">
          {activeCount} active subscriptions &amp; recurring bills
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass rounded-xl p-5 glass-hover transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-flux-cyan" />
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Monthly Total</p>
          </div>
          <p className="text-2xl font-mono font-bold text-flux-cyan text-glow-cyan">
            {formatCurrency(totalMonthly)}
          </p>
          <p className="text-xs text-zinc-500 mt-1">/month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-5 glass-hover transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-flux-red" />
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Annual Cost</p>
          </div>
          <p className="text-2xl font-mono font-bold text-flux-red">
            {formatCurrency(totalAnnual)}
          </p>
          <p className="text-xs text-zinc-500 mt-1">/year</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass rounded-xl p-5 glass-hover transition-all duration-300"
        >
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-3">
            By Category
          </p>
          <div className="space-y-2">
            {categoryBreakdown.map(([cat, amount]) => (
              <div key={cat} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[cat] ?? "#71717a" }}
                  />
                  <span className="text-xs text-zinc-400">{cat}</span>
                </div>
                <span className="text-xs font-mono text-zinc-300">
                  {formatCurrency(amount)}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="space-y-2">
        {charges.map((charge, i) => {
          const color = CATEGORY_COLORS[charge.category_l1] ?? "#71717a";
          return (
            <motion.div
              key={charge.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.03 }}
              className={`glass rounded-xl p-4 glass-hover transition-all duration-300 ${
                !charge.is_active ? "opacity-50" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${color}15` }}
                  >
                    <RefreshCw className="w-4 h-4" style={{ color }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      {charge.merchant_clean}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                        style={{
                          backgroundColor: `${color}15`,
                          color,
                        }}
                      >
                        {charge.category_l1}
                      </span>
                      <span className="text-[10px] text-zinc-600">
                        {charge.category_l2}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm font-mono font-semibold text-zinc-200">
                      {formatCurrency(charge.amount)}
                    </p>
                    <p className="text-[10px] text-zinc-500 capitalize">
                      {charge.frequency}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                      <Calendar className="w-3 h-3" />
                      <span>Last: {formatDate(charge.last_charged)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-zinc-400 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      <span>Next: {formatDate(charge.next_expected)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        charge.is_active ? "bg-flux-green animate-pulse" : "bg-zinc-600"
                      }`}
                    />
                    <span className="text-[10px] text-zinc-500">
                      {charge.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
