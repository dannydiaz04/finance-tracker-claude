"use client";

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
  ReferenceLine,
} from "recharts";
import type { DailySpend } from "@/lib/data/types";
import { formatCurrency, formatDate } from "@/lib/formatters";

interface Props {
  data: DailySpend[];
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: DailySpend }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const over = d.amount > d.budget_daily;
  return (
    <div className="glass rounded-lg p-3 border border-white/10 text-xs">
      <p className="text-zinc-400 mb-1">{formatDate(d.date)}</p>
      <p className={`font-mono font-medium ${over ? "text-flux-red" : "text-flux-cyan"}`}>
        {formatCurrency(d.amount)}
      </p>
      <p className="text-zinc-500 text-[10px] mt-0.5">
        Budget: {formatCurrency(d.budget_daily)}
      </p>
    </div>
  );
}

export function DailySpendBars({ data }: Props) {
  const mounted = useIsMounted();
  const avgBudget = data.length > 0 ? data[0].budget_daily : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass rounded-xl p-5 glass-hover transition-all duration-300"
    >
      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">
        Daily Spend (30d)
      </p>

      <div className="h-[200px]">
        {!mounted ? null : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fill: "#71717a", fontSize: 9 }}
              axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
              tickLine={false}
              tickFormatter={(v) => {
                const d = new Date(v + "T00:00:00");
                return d.getDate().toString();
              }}
              interval={4}
            />
            <YAxis
              tick={{ fill: "#71717a", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
              width={40}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={avgBudget}
              stroke="#fbbf24"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
            />
            <Bar
              dataKey="amount"
              radius={[2, 2, 0, 0]}
              animationDuration={800}
              animationBegin={400}
            >
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.amount > entry.budget_daily ? "#ff3366" : "#00f0ff"}
                  opacity={0.7}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
