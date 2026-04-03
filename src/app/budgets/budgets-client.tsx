"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useIsMounted } from "@/hooks/useIsMounted";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { AlertTriangle, CheckCircle2, TrendingUp } from "lucide-react";
import type { Budget, MonthlyTrend } from "@/lib/data/types";
import { formatCurrency, formatMonth } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categorizer/rules";

interface Props {
  initialBudgets: Budget[];
  trends: MonthlyTrend[];
}

export function BudgetsClient({ initialBudgets, trends }: Props) {
  const mounted = useIsMounted();
  const [budgets] = useState(initialBudgets);
  const [daysLeft, setDaysLeft] = useState(15);
  const [monthLabel, setMonthLabel] = useState("");

  useEffect(() => {
    const now = new Date();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    setDaysLeft(Math.max(1, endOfMonth - now.getDate()));
    setMonthLabel(now.toLocaleDateString("en-US", { month: "long", year: "numeric" }));
  }, []);

  const totalBudget = budgets.reduce((s, b) => s + b.monthly_limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.current_spend, 0);
  const overallPct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const overBudgetCount = budgets.filter(
    (b) => b.current_spend > b.monthly_limit
  ).length;

  const chartData = trends.map((t) => ({
    month: formatMonth(t.month),
    expenses: t.expenses,
    budget: totalBudget,
  }));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-white mb-1">Budget Tracker</h1>
        <p className="text-sm text-zinc-500">
          {monthLabel}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass rounded-xl p-5 glass-hover transition-all duration-300"
        >
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
            Total Budget
          </p>
          <p className="text-2xl font-mono font-bold text-white">
            {formatCurrency(totalBudget)}
          </p>
          <p className="text-xs text-zinc-500 mt-1">/month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-5 glass-hover transition-all duration-300"
        >
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
            Spent This Month
          </p>
          <p className={`text-2xl font-mono font-bold ${overallPct > 100 ? "text-flux-red" : "text-flux-cyan"}`}>
            {formatCurrency(totalSpent)}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {overallPct.toFixed(1)}% of budget
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass rounded-xl p-5 glass-hover transition-all duration-300"
        >
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
            Status
          </p>
          {overBudgetCount > 0 ? (
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-flux-red" />
              <p className="text-lg font-semibold text-flux-red">
                {overBudgetCount} over budget
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-flux-green" />
              <p className="text-lg font-semibold text-flux-green">All on track</p>
            </div>
          )}
          <p className="text-xs text-zinc-500 mt-1">
            {formatCurrency(totalBudget - totalSpent)} remaining
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-xl p-5 glass-hover transition-all duration-300"
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-zinc-500" />
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Monthly Spend vs Budget
          </p>
        </div>
        <div className="h-[200px]">
          {!mounted ? null : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={{ stroke: "rgba(255,255,255,0.06)" }} tickLine={false} />
              <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} width={45} />
              <Tooltip
                contentStyle={{ background: "rgba(15,15,24,0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: "#71717a" }}
                formatter={(value) => [formatCurrency(Number(value))]}
              />
              <Bar dataKey="expenses" radius={[4, 4, 0, 0]} animationDuration={800}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.expenses > entry.budget ? "#ff3366" : "#00f0ff"} opacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="space-y-3"
      >
        <p className="text-xs text-zinc-500 uppercase tracking-wider px-1">
          Category Budgets
        </p>
        {budgets.map((budget, i) => {
          const pct = budget.monthly_limit > 0
            ? (budget.current_spend / budget.monthly_limit) * 100
            : 0;
          const isOver = pct > 100;
          const isWarning = pct > 80 && !isOver;
          const color = isOver
            ? "#ff3366"
            : isWarning
              ? "#fbbf24"
              : CATEGORY_COLORS[budget.category_l1] ?? "#00f0ff";
          const remaining = budget.monthly_limit - budget.current_spend;

          return (
            <motion.div
              key={budget.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="glass rounded-xl p-4 glass-hover transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-sm font-medium text-zinc-200">
                    {budget.category_l1}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-mono text-zinc-400">
                    {formatCurrency(budget.current_spend)} / {formatCurrency(budget.monthly_limit)}
                  </span>
                  <span
                    className="text-xs font-mono font-medium w-12 text-right"
                    style={{ color }}
                  >
                    {pct.toFixed(0)}%
                  </span>
                </div>
              </div>

              <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: color,
                    boxShadow: isOver ? `0 0 10px ${color}` : undefined,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(pct, 100)}%` }}
                  transition={{ duration: 1, delay: 0.4 + i * 0.08 }}
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[10px]">
                {isOver ? (
                  <span className="text-flux-red font-medium animate-pulse">
                    {formatCurrency(Math.abs(remaining))} over budget
                  </span>
                ) : (
                  <span className="text-zinc-600">
                    {formatCurrency(remaining)} remaining
                  </span>
                )}
                <span className="text-zinc-600">
                  ~${(remaining / daysLeft).toFixed(0)}/day left
                </span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
