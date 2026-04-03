"use client";

import { motion } from "framer-motion";
import { useIsMounted } from "@/hooks/useIsMounted";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { MonthlyTrend } from "@/lib/data/types";
import { formatCurrency, formatMonth } from "@/lib/formatters";

interface Props {
  data: MonthlyTrend[];
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; dataKey: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg p-3 border border-white/10 text-xs">
      <p className="text-zinc-400 mb-1.5 font-medium">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor:
                p.dataKey === "income" ? "#00ff88" : "#ff3366",
            }}
          />
          <span className="text-zinc-300 capitalize">{p.dataKey}:</span>
          <span className="font-mono text-white">
            {formatCurrency(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function CashFlowTimeline({ data }: Props) {
  const mounted = useIsMounted();
  const chartData = data.map((d) => ({
    ...d,
    month: formatMonth(d.month),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="glass rounded-xl p-5 glass-hover transition-all duration-300 col-span-full lg:col-span-2"
    >
      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">
        Cash Flow Timeline
      </p>

      <div className="h-[220px]">
        {!mounted ? null : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00ff88" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#00ff88" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff3366" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#ff3366" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={45}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="income"
              stroke="#00ff88"
              strokeWidth={2}
              fill="url(#incomeGrad)"
              animationDuration={1200}
            />
            <Area
              type="monotone"
              dataKey="expenses"
              stroke="#ff3366"
              strokeWidth={2}
              fill="url(#expenseGrad)"
              animationDuration={1200}
              animationBegin={300}
            />
          </AreaChart>
        </ResponsiveContainer>
        )}
      </div>

      <div className="flex items-center gap-6 mt-3">
        <div className="flex items-center gap-2 text-xs">
          <div className="w-3 h-[2px] rounded bg-flux-green" />
          <span className="text-zinc-400">Income</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-3 h-[2px] rounded bg-flux-red" />
          <span className="text-zinc-400">Expenses</span>
        </div>
      </div>
    </motion.div>
  );
}
