import { NextResponse } from "next/server";
import { parseDraftStore } from "@/lib/parse-draft-store";
import { persistDataset } from "@/services/persistence/dataset-repository";
import { buildDataset } from "@/services/upload/build-dataset";

export async function POST(request: Request) {
  try {
    const { draftId, mapping } = await request.json();
    const draft = parseDraftStore.get(String(draftId));
    if (!draft) {
      return NextResponse.json({ error: "The parsed upload draft expired. Please upload the report again." }, { status: 404 });
    }

    const built = buildDataset({
      fileName: draft.fileName,
      fileType: draft.fileType,
      rows: draft.rows,
      manualMapping: mapping
    });

    if (built.error) {
      return NextResponse.json(built.error.body, { status: built.error.status });
    }

    const dataset = built.dataset;
    if (!dataset) {
      return NextResponse.json({ error: "Manual mapping failed unexpectedly." }, { status: 500 });
    }

    parseDraftStore.delete(draft.id);
    await persistDataset(dataset);
    return NextResponse.json(dataset);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Manual mapping failed." },
      { status: 500 }
    );
  }
}
