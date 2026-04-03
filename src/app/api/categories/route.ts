import { NextRequest, NextResponse } from "next/server";
import { getDataService } from "@/lib/data";

export async function GET(request: NextRequest) {
  const ds = getDataService();
  const format = request.nextUrl.searchParams.get("format");

  if (format === "hierarchy") {
    const hierarchy = await ds.getCategoryHierarchy();
    return NextResponse.json(hierarchy);
  }

  const categories = await ds.getCategories();
  return NextResponse.json(categories);
}
