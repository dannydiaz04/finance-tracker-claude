import { NextRequest, NextResponse } from "next/server";
import { getDataService } from "@/lib/data";

export async function GET(request: NextRequest) {
  const ds = getDataService();
  const params = request.nextUrl.searchParams;

  const filters = {
    search: params.get("search") ?? undefined,
    category_l1: params.get("category_l1") ?? undefined,
    category_l2: params.get("category_l2") ?? undefined,
    date_from: params.get("date_from") ?? undefined,
    date_to: params.get("date_to") ?? undefined,
    amount_min: params.get("amount_min") ? Number(params.get("amount_min")) : undefined,
    amount_max: params.get("amount_max") ? Number(params.get("amount_max")) : undefined,
    transaction_type: params.get("transaction_type") ?? undefined,
    is_recurring: params.get("is_recurring") ? params.get("is_recurring") === "true" : undefined,
    page: params.get("page") ? Number(params.get("page")) : 1,
    page_size: params.get("page_size") ? Number(params.get("page_size")) : 50,
    sort_by: params.get("sort_by") ?? "date",
    sort_dir: (params.get("sort_dir") as "asc" | "desc") ?? "desc",
  };

  const result = await ds.getTransactions(filters);
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const ds = getDataService();
  const body = await request.json();
  const txn = await ds.createTransaction(body);
  return NextResponse.json(txn, { status: 201 });
}
