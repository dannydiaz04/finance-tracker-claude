import { NextRequest, NextResponse } from "next/server";
import { getDataService } from "@/lib/data";

export async function POST(request: NextRequest) {
  const ds = getDataService();
  const body = await request.json();
  const { transaction_ids } = body as { transaction_ids: string[] };

  if (!transaction_ids?.length) {
    return NextResponse.json({ error: "No transaction IDs provided" }, { status: 400 });
  }

  const results = await ds.categorizeTransactions(transaction_ids);
  return NextResponse.json({ results, count: results.length });
}
