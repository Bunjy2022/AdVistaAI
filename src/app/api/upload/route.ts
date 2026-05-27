import { NextResponse } from "next/server";
import { getColumnDebug, mapColumns } from "@/services/normalizer/column-map";
import { parseUpload } from "@/services/upload/parse-upload";
import { persistDataset } from "@/services/persistence/dataset-repository";
import { parseDraftStore } from "@/lib/parse-draft-store";
import { buildDataset } from "@/services/upload/build-dataset";

const allowedExtensions = new Set(["xlsx", "csv", "pdf", "doc", "docx", "png", "jpg", "jpeg", "webp"]);

function detectFileType(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (!allowedExtensions.has(extension)) return null;
  if (["png", "jpg", "jpeg", "webp"].includes(extension)) return "IMAGE";
  return extension.toUpperCase();
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file was provided." }, { status: 400 });
    }

    const fileType = detectFileType(file.name);
    if (!fileType) {
      return NextResponse.json({ error: "Unsupported file type." }, { status: 415 });
    }

    if (file.size > 30 * 1024 * 1024) {
      return NextResponse.json({ error: "File is larger than the current 30MB limit." }, { status: 413 });
    }

    const parsed = await parseUpload(file, fileType);
    if (!parsed.rows.length) {
      return NextResponse.json(
        {
          error: "No table-like Meta Ads rows could be extracted from this file.",
          details: "For PDFs, DOCX, and screenshots, make sure the report contains visible tabular campaign metrics."
        },
        { status: 422 }
      );
    }

    const built = buildDataset({ fileName: file.name, fileType, rows: parsed.rows });
    if (built.error) {
      const headers = Object.keys(parsed.rows[0]);
      const draftId = crypto.randomUUID();
      parseDraftStore.set(draftId, {
        id: draftId,
        fileName: file.name,
        fileType,
        rows: parsed.rows,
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
      return NextResponse.json({ error: "Upload failed unexpectedly." }, { status: 500 });
    }
    await persistDataset(dataset);
    return NextResponse.json(dataset);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed unexpectedly." },
      { status: 500 }
    );
  }
}
