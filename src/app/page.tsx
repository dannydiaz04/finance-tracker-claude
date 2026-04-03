import { getDataService } from "@/lib/data";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const ds = getDataService();

  const [metrics, trends, dailySpend, categorySpend, budgets, { data: recentTxns }] =
    await Promise.all([
      ds.getDashboardMetrics(),
      ds.getMonthlyTrends(7),
      ds.getDailySpend(30),
      ds.getCategorySpend(),
      ds.getBudgets(),
      ds.getTransactions({ page_size: 20, sort_by: "date", sort_dir: "desc" }),
    ]);

  return (
    <DashboardClient
      metrics={metrics}
      trends={trends}
      dailySpend={dailySpend}
      categorySpend={categorySpend}
      budgets={budgets}
      recentTransactions={recentTxns}
    />
  );
}
