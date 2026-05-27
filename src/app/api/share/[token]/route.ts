import { NextResponse } from "next/server";
import { shareStore } from "@/lib/share-store";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const shared = shareStore.get(token);
  if (!shared) {
    return NextResponse.json({ error: "Shared dashboard was not found or has expired." }, { status: 404 });
  }
  return NextResponse.json(shared);
}
