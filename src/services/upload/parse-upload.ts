import Papa from "papaparse";
import * as XLSX from "xlsx";
import mammoth from "mammoth";
import type { ReportLevel } from "@/types/ads";
import { mapColumns } from "@/services/normalizer/column-map";

export type ParsedUpload = {
  rows: Record<string, unknown>[];
  rawText?: string;
};

function rowsFromDelimitedText(text: string) {
  const parsed = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false
  });
  return parsed.data.filter((row) => Object.values(row).some(Boolean));
}

function rowsFromLooseText(text: string) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const tableLike = lines.filter((line) => line.includes(",") || line.includes("\t") || /\s{2,}/.test(line));
  if (tableLike.length < 2) return [];
  const delimiter = tableLike[0].includes("\t") ? "\t" : tableLike[0].includes(",") ? "," : /\s{2,}/;
  const headers = tableLike[0].split(delimiter).map((header) => header.trim()).filter(Boolean);
  return tableLike.slice(1).map((line) => {
    const cells = line.split(delimiter).map((cell) => cell.trim());
    return Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ""]));
  });
}

export function detectReportLevel(headers: string[]): ReportLevel {
  const mapped = new Set(mapColumns(headers).values());
  if (mapped.has("adName") || mapped.has("creativeType")) return "ad";
  if (mapped.has("adSetName") || mapped.has("audience")) return "adset";
  if (mapped.has("campaignName")) return "campaign";
  return "unknown";
}

export async function parseUpload(file: File, fileType: string): Promise<ParsedUpload> {
  const buffer = Buffer.from(await file.arrayBuffer());

  if (fileType === "CSV") {
    return { rows: rowsFromDelimitedText(buffer.toString("utf-8")) };
  }

  if (fileType === "XLSX") {
    const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
    const firstSheet = workbook.SheetNames[0];
    if (!firstSheet) return { rows: [] };
    return { rows: XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[firstSheet], { defval: "" }) };
  }

  if (fileType === "DOC" || fileType === "DOCX") {
    const result = await mammoth.extractRawText({ buffer });
    const rows = rowsFromLooseText(result.value);
    return { rows, rawText: result.value };
  }

  if (fileType === "PDF") {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();
    const rows = rowsFromLooseText(result.text);
    return { rows, rawText: result.text };
  }

  if (fileType === "IMAGE") {
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("eng");
    const result = await worker.recognize(buffer);
    await worker.terminate();
    const rows = rowsFromLooseText(result.data.text);
    return { rows, rawText: result.data.text };
  }

  throw new Error("Unsupported file type.");
}

export async function parseGoogleSheet(url: string) {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) throw new Error("Invalid Google Sheets URL.");
  const gid = new URL(url).searchParams.get("gid") ?? "0";
  const csvUrl = `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv&gid=${gid}`;
  const response = await fetch(csvUrl, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Google Sheet could not be fetched. Make sure it is shared with view access or connect a Google account.");
  }
  return rowsFromDelimitedText(await response.text());
}
