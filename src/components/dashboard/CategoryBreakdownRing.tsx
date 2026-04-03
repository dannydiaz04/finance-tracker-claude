"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useIsMounted } from "@/hooks/useIsMounted";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { CategorySpend } from "@/lib/data/types";
import { formatCurrency } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categorizer/rules";

interface Props {
  data: CategorySpend[];
}

export function CategoryBreakdownRing({ data }: Props) {
  const mounted = useIsMounted();
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  const grouped = new Map<string, number>();
  for (const item of data) {
    grouped.set(item.category_l1, (grouped.get(item.category_l1) ?? 0) + item.amount);
  }

  const chartData = Array.from(grouped.entries())
    .map(([category_l1, amount]) => ({
      category_l1,
      amount: Math.round(amount * 100) / 100,
      color: CATEGORY_COLORS[category_l1] ?? "#71717a",
    }))
    .sort((a, b) => b.amount - a.amount);

  const total = chartData.reduce((s, d) => s + d.amount, 0);
  const activeItem = activeIndex !== undefined ? chartData[activeIndex] : undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass rounded-xl p-5 glass-hover transition-all duration-300"
    >
      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">
        Category Breakdown
      </p>

      <div className="flex items-center gap-4">
        <div className="w-[180px] h-[180px] shrink-0 relative">
          {!mounted ? null : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                dataKey="amount"
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(undefined)}
                animationBegin={200}
                animationDuration={800}
                stroke="transparent"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry.color}
                    opacity={activeIndex === undefined || activeIndex === index ? 0.85 : 0.3}
                    style={{
                      transform: activeIndex === index ? "scale(1.05)" : "scale(1)",
                      transformOrigin: "center",
                      transition: "all 0.2s ease",
                    }}
                  />
                ))}
              </Pie>
              <Tooltip
                content={() => null}
              />
            </PieChart>
          </ResponsiveContainer>
          )}
          {/* Center label */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {activeItem ? (
              <div className="text-center">
                <p className="text-xs font-medium text-white truncate max-w-[80px]">
                  {activeItem.category_l1}
                </p>
                <p className="text-[10px] font-mono text-zinc-400">
                  {formatCurrency(activeItem.amount, true)}
                </p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-xs text-zinc-500">Total</p>
                <p className="text-[10px] font-mono text-zinc-400">
                  {formatCurrency(total, true)}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
          {chartData.slice(0, 8).map((item, i) => (
            <motion.div
              key={item.category_l1}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.05 }}
              className={`flex items-center justify-between text-xs py-1 px-2 rounded cursor-default transition-colors ${
                activeIndex === i ? "bg-white/5" : ""
              }`}
              onMouseEnter={() => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex(undefined)}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-zinc-300 truncate">{item.category_l1}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-zinc-400">
                  {formatCurrency(item.amount, true)}
                </span>
                <span className="text-zinc-600 w-8 text-right">
                  {((item.amount / total) * 100).toFixed(0)}%
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
