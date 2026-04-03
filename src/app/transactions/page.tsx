import { getDataService } from "@/lib/data";
import { TransactionsClient } from "./transactions-client";

export default async function TransactionsPage() {
  const ds = getDataService();
  const [{ data, total }, hierarchy] = await Promise.all([
    ds.getTransactions({ page_size: 500 }),
    ds.getCategoryHierarchy(),
  ]);

  return <TransactionsClient initialData={data} total={total} categoryHierarchy={hierarchy} />;
}
