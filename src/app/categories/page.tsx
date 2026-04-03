import { getDataService } from "@/lib/data";
import { CategoriesClient } from "./categories-client";

export default async function CategoriesPage() {
  const ds = getDataService();
  const [hierarchy, categorySpend] = await Promise.all([
    ds.getCategoryHierarchy(),
    ds.getCategorySpend(),
  ]);

  return <CategoriesClient hierarchy={hierarchy} categorySpend={categorySpend} />;
}
