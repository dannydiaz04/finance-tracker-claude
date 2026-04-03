"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

interface Props {
  budgetUsedPct: number;
  dailyBurnRate: number;
}

export function SpendVelocityGauge({ budgetUsedPct, dailyBurnRate }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  const clamped = Math.min(budgetUsedPct, 120);
  const angle = (clamped / 120) * 180;
  const radius = 80;
  const cx = 100;
  const cy = 95;

  function polarToCartesian(angleDeg: number) {
    const rad = ((angleDeg - 180) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  }

  const startPoint = polarToCartesian(0);
  const endPointFull = polarToCartesian(180);
  const endPointValue = polarToCartesian(angle);
  const largeArc = angle > 180 ? 1 : 0;

  const bgPath = `M ${startPoint.x} ${startPoint.y} A ${radius} ${radius} 0 ${1} 1 ${endPointFull.x} ${endPointFull.y}`;
  const valuePath = `M ${startPoint.x} ${startPoint.y} A ${radius} ${radius} 0 ${largeArc} 1 ${endPointValue.x} ${endPointValue.y}`;

  const statusColor =
    budgetUsedPct < 60
      ? "#00ff88"
      : budgetUsedPct < 85
        ? "#00f0ff"
        : budgetUsedPct < 100
          ? "#fbbf24"
          : "#ff3366";

  const statusLabel =
    budgetUsedPct < 60
      ? "On Track"
      : budgetUsedPct < 85
        ? "Moderate"
        : budgetUsedPct < 100
          ? "Caution"
          : "Over Budget";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass rounded-xl p-5 glass-hover transition-all duration-300"
    >
      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">
        Spend Velocity
      </p>

      <div className="flex justify-center">
        <svg width="200" height="120" viewBox="0 0 200 120">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00ff88" />
              <stop offset="50%" stopColor="#00f0ff" />
              <stop offset="80%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ff3366" />
            </linearGradient>
            <filter id="gaugeGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d={bgPath}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="10"
            strokeLinecap="round"
          />

          <motion.path
            d={valuePath}
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth="10"
            strokeLinecap="round"
            filter="url(#gaugeGlow)"
            initial={{ pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : {}}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />

          <text
            x={cx}
            y={cy - 10}
            textAnchor="middle"
            className="fill-white font-mono text-2xl font-bold"
          >
            {Math.round(budgetUsedPct)}%
          </text>
          <text
            x={cx}
            y={cy + 10}
            textAnchor="middle"
            className="fill-zinc-500 text-[10px]"
          >
            of budget used
          </text>
        </svg>
      </div>

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: statusColor }}
          />
          <span className="text-xs font-medium" style={{ color: statusColor }}>
            {statusLabel}
          </span>
        </div>
        <span className="text-xs text-zinc-500 font-mono">
          ${dailyBurnRate.toFixed(0)}/day
        </span>
      </div>
    </motion.div>
  );
}
