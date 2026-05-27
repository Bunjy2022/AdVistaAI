import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { format } = await request.json();
  if (!["pdf", "png"].includes(format)) {
    return NextResponse.json({ error: "Export format must be pdf or png." }, { status: 400 });
  }

  return NextResponse.json({
    exportId: crypto.randomUUID(),
    status: "QUEUED",
    format,
    next: "Render dashboard with a headless browser and store the artifact."
  });
}
