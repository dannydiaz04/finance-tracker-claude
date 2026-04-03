import { NextRequest, NextResponse } from "next/server";
import { getDataService } from "@/lib/data";
import type { Transaction } from "@/lib/data/types";

export async function POST(request: NextRequest) {
  const ds = getDataService();
  const body = await request.json();
  const { transactions, columnMapping } = body as {
    transactions: Record<string, string>[];
    columnMapping: Record<string, string>;
  };

  if (!transactions?.length) {
    return NextResponse.json({ error: "No transactions provided" }, { status: 400 });
  }

  const mapped: Omit<Transaction, "transaction_id" | "ingested_at">[] = transactions.map((row) => ({
    account_id: "acct_checking_001",
    date: row[columnMapping.date] ?? "",
    posted_date: row[columnMapping.posted_date] ?? row[columnMapping.date] ?? "",
    description_raw: row[columnMapping.description] ?? "",
    amount: parseFloat(row[columnMapping.amount] ?? "0"),
    transaction_type: parseFloat(row[columnMapping.amount] ?? "0") < 0 ? "debit" : "credit",
    balance_after: parseFloat(row[columnMapping.balance] ?? "0"),
    source: "csv_import" as const,
    category_l1: "Uncategorized",
    category_l2: "Unknown",
    category_l3: "Unknown",
    merchant_clean: "",
    is_recurring: false,
    recurrence_group_id: null,
    tags: [],
    notes: "",
    categorization_method: "uncategorized" as const,
    confidence_score: 0,
  }));

  const result = await ds.importTransactions(mapped);
  return NextResponse.json(result);
}
