import { NextResponse } from "next/server";
import { mapColumns, getColumnDebug } from "@/services/normalizer/column-map";
import { parseGoogleSheet } from "@/services/upload/parse-upload";
import { persistDataset } from "@/services/persistence/dataset-repository";
import { parseDraftStore } from "@/lib/parse-draft-store";
import { buildDataset } from "@/services/upload/build-dataset";

export async function POST(request: Request) {
  try {
    const { url } = await request.json();
    if (!url || !String(url).includes("docs.google.com/spreadsheets")) {
      return NextResponse.json({ error: "Please provide a valid Google Sheets URL." }, { status: 400 });
    }

    const rows = await parseGoogleSheet(String(url));
    if (!rows.length) {
      return NextResponse.json({ error: "No rows were found in the Google Sheet." }, { status: 422 });
    }

    const built = buildDataset({ fileName: "Google Sheet", fileType: "GOOGLE_SHEET", rows });
    if (built.error) {
      const headers = Object.keys(rows[0]);
      const draftId = crypto.randomUUID();
      parseDraftStore.set(draftId, {
        id: draftId,
        fileName: "Google Sheet",
        fileType: "GOOGLE_SHEET",
        rows,
        headers,
        createdAt: new Date().toISOString()
      });
      return NextResponse.json(
        {
          ...built.error.body,
          draftId,
          detectedColumns: headers,
          mappedColumns: Object.fromEntries(mapColumns(headers)),
          columnDebug: getColumnDebug(headers)
        },
        { status: built.error.status }
      );
    }

    const dataset = built.dataset;
    if (!dataset) {
      return NextResponse.json({ error: "Google Sheets import failed unexpectedly." }, { status: 500 });
    }
    await persistDataset(dataset);
    return NextResponse.json(dataset);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Google Sheets import failed." },
      { status: 500 }
    );
  }
}
