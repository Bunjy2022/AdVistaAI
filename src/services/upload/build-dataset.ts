import { generateInsights } from "@/services/ai/insight-engine";
import { getColumnDebug, mapColumns, missingRequiredColumns } from "@/services/normalizer/column-map";
import { normalizeRows } from "@/services/normalizer/normalize-records";
import { detectReportLevel } from "@/services/upload/parse-upload";
import type { ProcessedDataset } from "@/types/ads";

export function buildDataset({
  fileName,
  fileType,
  rows,
  manualMapping
}: {
  fileName: string;
  fileType: string;
  rows: Record<string, unknown>[];
  manualMapping?: Record<string, string>;
}): { dataset?: ProcessedDataset; error?: ResponseInit & { body: Record<string, unknown> } } {
  const headers = Object.keys(rows[0] ?? {});
  const mappedColumns = Object.fromEntries(mapColumns(headers, manualMapping));
  const columnDebug = getColumnDebug(headers);
  const missingColumns = missingRequiredColumns(headers);

  console.info("AdVista parser detected columns", headers);
  console.info("AdVista parser mapped columns", mappedColumns);
  console.info("AdVista parser column debug", columnDebug);

  if (!manualMapping && missingColumns.length) {
    return {
      error: {
        status: 422,
        body: {
          error: "Auto-mapping could not confidently identify the report structure.",
          missingColumns,
          detectedColumns: headers,
          mappedColumns,
          columnDebug,
          requiresManualMapping: true
        }
      }
    };
  }

  const records = normalizeRows(rows, manualMapping);
  if (!records.length) {
    return {
      error: {
        status: 422,
        body: {
          error: "Rows were parsed but could not be normalized.",
          detectedColumns: headers,
          mappedColumns,
          columnDebug,
          requiresManualMapping: true
        }
      }
    };
  }

  return {
    dataset: {
      uploadId: crypto.randomUUID(),
      fileName,
      fileType,
      reportLevel: detectReportLevel(headers),
      rowCount: records.length,
      records,
      mappedColumns,
      missingColumns: [],
      insights: generateInsights(records, "marketer"),
      createdAt: new Date().toISOString()
    }
  };
}
