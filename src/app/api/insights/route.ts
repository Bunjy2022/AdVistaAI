import { NextResponse } from "next/server";
import { generateInsights } from "@/services/ai/insight-engine";
import type { InsightAudience } from "@/types/ads";

export async function POST(request: Request) {
  const { records, audience = "ceo" } = await request.json();
  if (!Array.isArray(records) || !records.length) {
    return NextResponse.json({ error: "Insights require uploaded, normalized records." }, { status: 400 });
  }
  return NextResponse.json({ insights: generateInsights(records, audience as InsightAudience) });
}
