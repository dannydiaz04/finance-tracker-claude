"use client";

import { motion } from "framer-motion";
import type { Budget } from "@/lib/data/types";
import { formatCurrency } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categorizer/rules";

interface Props {
  budgets: Budget[];
}

export function BudgetHealthBars({ budgets }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.45 }}
      className="glass rounded-xl p-5 glass-hover transition-all duration-300"
    >
      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">
        Budget Health
      </p>

      <div className="space-y-3">
        {budgets.map((budget, i) => {
          const pct = budget.monthly_limit > 0
            ? (budget.current_spend / budget.monthly_limit) * 100
            : 0;
          const isOver = pct > 100;
          const isWarning = pct > 80 && pct <= 100;
          const color = isOver
            ? "#ff3366"
            : isWarning
              ? "#fbbf24"
              : CATEGORY_COLORS[budget.category_l1] ?? "#00f0ff";

          return (
            <motion.div
              key={budget.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.05 }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-zinc-300">{budget.category_l1}</span>
                <span className="text-xs font-mono text-zinc-500">
                  {formatCurrency(budget.current_spend)} / {formatCurrency(budget.monthly_limit)}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: color,
                    boxShadow: isOver ? `0 0 8px ${color}` : undefined,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(pct, 100)}%` }}
                  transition={{ duration: 1, delay: 0.6 + i * 0.08, ease: "easeOut" }}
                />
              </div>
              {isOver && (
                <p className="text-[10px] text-flux-red mt-0.5 font-medium animate-pulse">
                  {formatCurrency(budget.current_spend - budget.monthly_limit)} over budget
                </p>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
