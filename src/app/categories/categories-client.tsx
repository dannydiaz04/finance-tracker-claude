"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronDown } from "lucide-react";
import type { CategoryHierarchy, CategorySpend } from "@/lib/data/types";
import { formatCurrency } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categorizer/rules";

interface Props {
  hierarchy: CategoryHierarchy[];
  categorySpend: CategorySpend[];
}

export function CategoriesClient({ hierarchy, categorySpend }: Props) {
  const [expandedL1, setExpandedL1] = useState<Set<string>>(new Set());
  const [expandedL2, setExpandedL2] = useState<Set<string>>(new Set());

  function toggleL1(l1: string) {
    const next = new Set(expandedL1);
    next.has(l1) ? next.delete(l1) : next.add(l1);
    setExpandedL1(next);
  }

  function toggleL2(key: string) {
    const next = new Set(expandedL2);
    next.has(key) ? next.delete(key) : next.add(key);
    setExpandedL2(next);
  }

  function getL1Spend(l1: string): number {
    return categorySpend
      .filter((s) => s.category_l1 === l1)
      .reduce((sum, s) => sum + s.amount, 0);
  }

  function getL2Spend(l1: string, l2: string): number {
    return categorySpend
      .filter((s) => s.category_l1 === l1 && s.category_l2 === l2)
      .reduce((sum, s) => sum + s.amount, 0);
  }

  function getL2Count(l1: string, l2: string): number {
    const found = categorySpend.find((s) => s.category_l1 === l1 && s.category_l2 === l2);
    return found?.count ?? 0;
  }

  const totalSpend = categorySpend.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-white mb-1">Categories</h1>
        <p className="text-sm text-zinc-500">
          {hierarchy.length} top-level categories &middot;{" "}
          {formatCurrency(totalSpend)} total spend
        </p>
      </motion.div>

      <div className="space-y-2">
        {hierarchy.map((cat, i) => {
          const isExpanded = expandedL1.has(cat.l1);
          const spend = getL1Spend(cat.l1);
          const pct = totalSpend > 0 ? (spend / totalSpend) * 100 : 0;
          const color = CATEGORY_COLORS[cat.l1] ?? "#71717a";

          return (
            <motion.div
              key={cat.l1}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <div
                onClick={() => toggleL1(cat.l1)}
                className="glass rounded-xl p-4 cursor-pointer glass-hover transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                      style={{ backgroundColor: `${color}15`, color }}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <span className="text-sm font-medium text-zinc-200">
                        {cat.l1}
                      </span>
                      <p className="text-[10px] text-zinc-600">
                        {cat.children.length} subcategories
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-24 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(pct, 100)}%` }}
                        transition={{ duration: 0.8, delay: i * 0.05 }}
                      />
                    </div>
                    <span className="text-sm font-mono text-zinc-300 w-24 text-right">
                      {formatCurrency(spend)}
                    </span>
                    <span className="text-xs text-zinc-500 w-10 text-right">
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="ml-6 mt-1 space-y-1 overflow-hidden"
                  >
                    {cat.children.map((l2Child) => {
                      const l2Key = `${cat.l1}__${l2Child.l2}`;
                      const l2Expanded = expandedL2.has(l2Key);
                      const l2Spend = getL2Spend(cat.l1, l2Child.l2);
                      const l2Count = getL2Count(cat.l1, l2Child.l2);

                      return (
                        <div key={l2Key}>
                          <div
                            onClick={() => toggleL2(l2Key)}
                            className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] cursor-pointer transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              {l2Child.children.length > 0 && (
                                l2Expanded ? (
                                  <ChevronDown className="w-3 h-3 text-zinc-500" />
                                ) : (
                                  <ChevronRight className="w-3 h-3 text-zinc-500" />
                                )
                              )}
                              <span className="text-xs text-zinc-400">
                                {l2Child.l2}
                              </span>
                              {l2Count > 0 && (
                                <span className="text-[10px] text-zinc-600">
                                  ({l2Count})
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-mono text-zinc-500">
                              {formatCurrency(l2Spend)}
                            </span>
                          </div>

                          <AnimatePresence>
                            {l2Expanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="ml-7 mt-0.5 space-y-0.5 overflow-hidden"
                              >
                                {l2Child.children.map((l3) => (
                                  <div
                                    key={l3.l3}
                                    className="flex items-center justify-between px-3 py-1.5 text-[11px]"
                                  >
                                    <span className="text-zinc-500">
                                      {l3.l3}
                                    </span>
                                    <div
                                      className="w-1.5 h-1.5 rounded-full"
                                      style={{ backgroundColor: color, opacity: 0.4 }}
                                    />
                                  </div>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
