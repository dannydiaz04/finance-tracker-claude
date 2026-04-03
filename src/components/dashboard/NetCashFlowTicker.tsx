"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";
import type { DashboardMetrics } from "@/lib/data/types";

interface Props {
  metrics: DashboardMetrics;
}

export function NetCashFlowTicker({ metrics }: Props) {
  const isPositive = metrics.net_cash_flow >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="col-span-full glass rounded-xl p-5 glass-hover transition-all duration-300"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Net Cash Flow
          </p>
          <div className="flex items-center gap-2">
            <AnimatedCounter
              value={metrics.net_cash_flow}
              prefix="$"
              className={`text-3xl font-bold ${
                isPositive ? "text-flux-green text-glow-green" : "text-flux-red text-glow-red"
              }`}
            />
            {isPositive ? (
              <TrendingUp className="w-6 h-6 text-flux-green" />
            ) : (
              <TrendingDown className="w-6 h-6 text-flux-red" />
            )}
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Income
          </p>
          <AnimatedCounter
            value={metrics.total_income}
            prefix="$"
            className="text-2xl font-semibold text-flux-green"
          />
          <p className="text-xs text-zinc-500">
            {metrics.transaction_count} transactions
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Expenses
          </p>
          <AnimatedCounter
            value={metrics.total_expenses}
            prefix="$"
            className="text-2xl font-semibold text-flux-red"
          />
          <p className="text-xs text-zinc-500">
            ${metrics.daily_burn_rate.toFixed(0)}/day avg
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5" />
            Savings Rate
          </p>
          <AnimatedCounter
            value={metrics.savings_rate}
            suffix="%"
            className={`text-2xl font-semibold ${
              metrics.savings_rate >= 20
                ? "text-flux-green"
                : metrics.savings_rate >= 10
                  ? "text-flux-yellow"
                  : "text-flux-red"
            }`}
          />
          <p className="text-xs text-zinc-500">
            ${metrics.total_recurring.toFixed(0)}/mo recurring
          </p>
        </div>
      </div>
    </motion.div>
  );
}
