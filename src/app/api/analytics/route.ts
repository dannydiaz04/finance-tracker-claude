import { NextRequest, NextResponse } from "next/server";
import { getDataService } from "@/lib/data";

export async function GET(request: NextRequest) {
  const ds = getDataService();
  const params = request.nextUrl.searchParams;
  const type = params.get("type") ?? "metrics";
  const dateFrom = params.get("date_from") ?? undefined;
  const dateTo = params.get("date_to") ?? undefined;

  switch (type) {
    case "metrics": {
      const metrics = await ds.getDashboardMetrics(dateFrom, dateTo);
      return NextResponse.json(metrics);
    }
    case "monthly_trends": {
      const months = params.get("months") ? Number(params.get("months")) : 7;
      const trends = await ds.getMonthlyTrends(months);
      return NextResponse.json(trends);
    }
    case "daily_spend": {
      const days = params.get("days") ? Number(params.get("days")) : 30;
      const spend = await ds.getDailySpend(days);
      return NextResponse.json(spend);
    }
    case "category_spend": {
      const spend = await ds.getCategorySpend(dateFrom, dateTo);
      return NextResponse.json(spend);
    }
    default:
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }
}
