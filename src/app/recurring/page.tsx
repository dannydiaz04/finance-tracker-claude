import { getDataService } from "@/lib/data";
import { RecurringClient } from "./recurring-client";

export default async function RecurringPage() {
  const ds = getDataService();
  const charges = await ds.getRecurringCharges();
  return <RecurringClient charges={charges} />;
}
