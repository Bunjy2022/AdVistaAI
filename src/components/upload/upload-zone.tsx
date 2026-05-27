"use client";

import { FileSpreadsheet, FileText, ImageIcon, Link as LinkIcon, UploadCloud } from "lucide-react";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useDashboardStore } from "@/store/dashboard-store";
import type { Insight, ProcessedDataset, ReportLevel, UniversalAdRecord } from "@/types/ads";
import { canonicalFields } from "@/services/normalizer/column-map";
import { generateInsights } from "@/services/ai/insight-engine";

const accepted = [".xlsx", ".csv", ".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg", ".webp"];

export function UploadZone({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { status, progress, error, setDataset, setError, setStatus } = useDashboardStore();
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [sheetUrl, setSheetUrl] = useState("");
  const [mappingDraft, setMappingDraft] = useState<{
    draftId: string;
    detectedColumns: string[];
    mappedColumns: Record<string, string>;
    columnDebug?: { source: string; normalized: string; bestMatch?: string; confidence: number }[];
  }>();
  const [manualMapping, setManualMapping] = useState<Record<string, string>>({});

  const uploadFiles = useCallback(async (files: File[]) => {
    if (!files.length) return;
    setFileName(files.length === 1 ? files[0].name : `${files.length} files selected`);
    setSelectedFiles(files.map((file) => file.name));
    setStatus("validating", 12);
    try {
      const datasets: ProcessedDataset[] = [];
      for (const [index, file] of files.entries()) {
        const body = new FormData();
        body.append("file", file);
        const baseProgress = 18 + Math.round((index / files.length) * 62);
        setStatus("uploading", baseProgress);
        setFileName(files.length === 1 ? file.name : `Processing ${index + 1} of ${files.length}: ${file.name}`);
        const response = await fetch("/api/upload", { method: "POST", body });
        setStatus("parsing", Math.min(baseProgress + 12, 82));
        const payload = await response.json();
        if (!response.ok) {
          if (payload.requiresManualMapping && payload.draftId) {
            setMappingDraft({
              draftId: payload.draftId,
              detectedColumns: payload.detectedColumns ?? [],
              mappedColumns: payload.mappedColumns ?? {},
              columnDebug: payload.columnDebug
            });
            setManualMapping(payload.mappedColumns ?? {});
          }
          const missing = payload.missingColumns?.length ? ` Missing: ${payload.missingColumns.join(", ")}.` : "";
          throw new Error(`${file.name}: ${payload.error ?? "Upload failed."}${missing}`);
        }
        datasets.push(payload as ProcessedDataset);
      }
      setStatus("normalizing", 72);
      setStatus("insights", 88);
      setDataset(combineDatasets(datasets));
      router.push("/dashboard");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    }
  }, [router, setDataset, setError, setStatus]);

  async function importSheet() {
    if (!sheetUrl) return;
    setFileName("Google Sheet");
    setStatus("uploading", 25);
    try {
      const response = await fetch("/api/google-sheets/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: sheetUrl })
      });
      setStatus("parsing", 55);
      const payload = await response.json();
      if (!response.ok) {
        if (payload.requiresManualMapping && payload.draftId) {
          setMappingDraft({
            draftId: payload.draftId,
            detectedColumns: payload.detectedColumns ?? [],
            mappedColumns: payload.mappedColumns ?? {},
            columnDebug: payload.columnDebug
          });
          setManualMapping(payload.mappedColumns ?? {});
        }
        const missing = payload.missingColumns?.length ? ` Missing: ${payload.missingColumns.join(", ")}.` : "";
        throw new Error(`${payload.error ?? "Google Sheet import failed."}${missing}`);
      }
      setStatus("insights", 88);
      setDataset(payload as ProcessedDataset);
      router.push("/dashboard");
    } catch (sheetError) {
      setError(sheetError instanceof Error ? sheetError.message : "Google Sheet import failed.");
    }
  }

  async function submitManualMapping() {
    if (!mappingDraft) return;
    setStatus("normalizing", 70);
    try {
      const response = await fetch("/api/upload/remap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId: mappingDraft.draftId, mapping: manualMapping })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Manual mapping failed.");
      setStatus("insights", 88);
      setDataset(payload as ProcessedDataset);
      setMappingDraft(undefined);
      router.push("/dashboard");
    } catch (mappingError) {
      setError(mappingError instanceof Error ? mappingError.message : "Manual mapping failed.");
    }
  }

  const statusText = {
    idle: "Waiting for a real Meta Ads report",
    validating: "Validating file type and size...",
    uploading: "Uploading report...",
    parsing: "Parsing campaign structure...",
    normalizing: "Normalizing metrics and mapping columns...",
    insights: "Generating insights...",
    ready: "Dashboard ready",
    error: "Upload needs attention"
  }[status];

  return (
    <div className={cn("rounded-lg border bg-card p-4", compact ? "shadow-lg" : "p-6")}>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const files = Array.from(event.dataTransfer.files ?? []);
          if (files.length) void uploadFiles(files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center transition",
          dragging ? "border-primary bg-primary/5" : "bg-muted/40 hover:bg-muted/70"
        )}
      >
        <UploadCloud className="h-8 w-8 text-primary" />
        <span className="mt-3 text-sm font-semibold">Drop your Meta Ads export or report</span>
        <span className="mt-1 max-w-sm text-xs text-muted-foreground">
          Excel, CSV, PDF, DOCX, and screenshots are accepted. You can select or drop multiple reports at once.
        </span>
        <input
          className="sr-only"
          type="file"
          multiple
          accept={accepted.join(",")}
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length) void uploadFiles(files);
          }}
        />
      </label>
      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
        <Input
          placeholder="Paste a Google Sheets URL"
          value={sheetUrl}
          onChange={(event) => setSheetUrl(event.target.value)}
        />
        <Button
          variant="secondary"
          onClick={importSheet}
          disabled={status !== "idle" && status !== "ready" && status !== "error"}
        >
          <LinkIcon className="h-4 w-4" />Import
        </Button>
      </div>
      {status !== "idle" && status !== "ready" && (
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge><FileSpreadsheet className="mr-1 h-3 w-3" />XLSX/CSV</Badge>
        <Badge><FileText className="mr-1 h-3 w-3" />PDF/DOCX</Badge>
        <Badge><ImageIcon className="mr-1 h-3 w-3" />OCR Image</Badge>
      </div>
      <div className="mt-4 rounded-md bg-background p-3 text-sm">
        <strong>{fileName || "No file selected"}</strong>
        <span className="ml-2 text-muted-foreground">{statusText}</span>
        {selectedFiles.length > 1 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {selectedFiles.map((name) => (
              <span key={name} className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">{name}</span>
            ))}
          </div>
        )}
        {error && <p className="mt-2 text-danger">{error}</p>}
      </div>
      {mappingDraft && (
        <div className="mt-4 rounded-lg border bg-background p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Manual column mapping</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Auto-detection was unsure. Confirm the detected columns, then generate the dashboard.
              </p>
            </div>
            <Button onClick={submitManualMapping}>Apply mapping</Button>
          </div>
          <div className="mt-4 max-h-72 space-y-2 overflow-auto">
            {mappingDraft.detectedColumns.map((column) => {
              const debug = mappingDraft.columnDebug?.find((item) => item.source === column);
              return (
                <div key={column} className="grid gap-2 rounded-md border p-3 sm:grid-cols-[1fr_220px]">
                  <div>
                    <div className="text-sm font-medium">{column}</div>
                    <div className="text-xs text-muted-foreground">
                      normalized: {debug?.normalized ?? column.toLowerCase()} · confidence: {debug?.confidence ?? "n/a"}
                    </div>
                  </div>
                  <select
                    className="h-10 rounded-md border bg-background px-3 text-sm"
                    value={manualMapping[column] ?? ""}
                    onChange={(event) => {
                      const value = event.target.value;
                      setManualMapping((current) => {
                        const next = { ...current };
                        if (value) next[column] = value;
                        else delete next[column];
                        return next;
                      });
                    }}
                  >
                    <option value="">Ignore column</option>
                    {canonicalFields.map((field) => (
                      <option key={field} value={field}>{field}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function combineDatasets(datasets: ProcessedDataset[]): ProcessedDataset {
  if (datasets.length === 1) return datasets[0];
  const records = datasets.flatMap((dataset) => tagRecords(dataset.records, dataset.fileName));
  const mappedColumns = datasets.reduce<Record<string, string>>((acc, dataset) => {
    for (const [source, target] of Object.entries(dataset.mappedColumns)) {
      acc[`${dataset.fileName}: ${source}`] = target;
    }
    return acc;
  }, {});
  const fileTypes = [...new Set(datasets.map((dataset) => dataset.fileType))].join(", ");
  const reportLevel = pickReportLevel(datasets.map((dataset) => dataset.reportLevel));
  const insights = generateInsights(records, "marketer") as Insight[];

  return {
    uploadId: crypto.randomUUID(),
    fileName: `${datasets.length} uploaded reports`,
    fileType: fileTypes,
    reportLevel,
    rowCount: records.length,
    records,
    mappedColumns,
    missingColumns: [],
    insights,
    createdAt: new Date().toISOString()
  };
}

function tagRecords(records: UniversalAdRecord[], fileName: string) {
  return records.map((record) => ({
    ...record,
    creativeType: record.creativeType || fileName
  }));
}

function pickReportLevel(levels: ReportLevel[]): ReportLevel {
  if (levels.includes("ad")) return "ad";
  if (levels.includes("adset")) return "adset";
  if (levels.includes("campaign")) return "campaign";
  return "unknown";
}
