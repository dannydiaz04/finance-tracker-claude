"use client";

import { NetCashFlowTicker } from "@/components/dashboard/NetCashFlowTicker";
import { SpendVelocityGauge } from "@/components/dashboard/SpendVelocityGauge";
import { CategoryBreakdownRing } from "@/components/dashboard/CategoryBreakdownRing";
import { CashFlowTimeline } from "@/components/dashboard/CashFlowTimeline";
import { DailySpendBars } from "@/components/dashboard/DailySpendBars";
import { BudgetHealthBars } from "@/components/dashboard/BudgetHealthBars";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import type {
  DashboardMetrics,
  MonthlyTrend,
  DailySpend,
  CategorySpend,
  Budget,
  Transaction,
} from "@/lib/data/types";

interface Props {
  metrics: DashboardMetrics;
  trends: MonthlyTrend[];
  dailySpend: DailySpend[];
  categorySpend: CategorySpend[];
  budgets: Budget[];
  recentTransactions: Transaction[];
}

export function DashboardClient({
  metrics,
  trends,
  dailySpend,
  categorySpend,
  budgets,
  recentTransactions,
}: Props) {
  return (
    <div className="space-y-4">
      <NetCashFlowTicker metrics={metrics} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SpendVelocityGauge
          budgetUsedPct={metrics.budget_used_pct}
          dailyBurnRate={metrics.daily_burn_rate}
        />
        <CategoryBreakdownRing data={categorySpend} />
        <BudgetHealthBars budgets={budgets} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <CashFlowTimeline data={trends} />
        <DailySpendBars data={dailySpend} />
      </div>

      <RecentTransactions transactions={recentTransactions} />
    </div>
  );
}
