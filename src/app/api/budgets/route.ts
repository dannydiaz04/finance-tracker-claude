import { NextRequest, NextResponse } from "next/server";
import { getDataService } from "@/lib/data";

export async function GET(request: NextRequest) {
  const ds = getDataService();
  const month = request.nextUrl.searchParams.get("month") ?? undefined;
  const budgets = await ds.getBudgets(month);
  return NextResponse.json(budgets);
}

export async function POST(request: NextRequest) {
  const ds = getDataService();
  const body = await request.json();
  const budget = await ds.createBudget(body);
  return NextResponse.json(budget, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const ds = getDataService();
  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "Budget ID required" }, { status: 400 });
  const budget = await ds.updateBudget(id, updates);
  if (!budget) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(budget);
}
