import { NextResponse } from "next/server";
import { shareStore } from "@/lib/share-store";
import type { ProcessedDataset } from "@/types/ads";

export async function POST(request: Request) {
  const { dataset, visibility = "private" } = await request.json();
  if (!dataset?.records?.length) {
    return NextResponse.json({ error: "A processed dashboard is required before sharing." }, { status: 400 });
  }
  const token = crypto.randomUUID().replaceAll("-", "");
  shareStore.set(token, {
    token,
    visibility,
    dataset: dataset as ProcessedDataset,
    createdAt: new Date().toISOString()
  });
  return NextResponse.json({ token, url: `/share/${token}` });
}
