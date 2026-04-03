import { getDataService } from "@/lib/data";
import { BudgetsClient } from "./budgets-client";

export default async function BudgetsPage() {
  const ds = getDataService();
  const [budgets, trends] = await Promise.all([
    ds.getBudgets(),
    ds.getMonthlyTrends(6),
  ]);

  return <BudgetsClient initialBudgets={budgets} trends={trends} />;
}
