import type { UniversalAdRecord } from "@/types/ads";
import { mapColumns, toNumber } from "./column-map";

const numericFields: (keyof UniversalAdRecord)[] = [
  "reach",
  "impressions",
  "spend",
  "ctr",
  "cpc",
  "cpm",
  "landingPageViews",
  "leads",
  "results",
  "costPerResult",
  "frequency",
  "clicks",
  "qualityScore"
];

export function normalizeRows(rows: Record<string, unknown>[], manualMapping?: Record<string, string>): UniversalAdRecord[] {
  if (!rows.length) return [];
  const mapping = mapColumns(Object.keys(rows[0]), manualMapping);

  return rows.map((row) => {
    const record: Partial<UniversalAdRecord> = {
      campaignName: "",
      adSetName: "",
      adName: ""
    };

    for (const [source, target] of mapping.entries()) {
      const value = row[source];
      record[target] = numericFields.includes(target) ? (toNumber(value) as never) : (String(value ?? "") as never);
    }

    for (const field of numericFields) {
      record[field] = toNumber(record[field]) as never;
    }

    if (!record.results && record.leads) record.results = record.leads;
    if (!record.leads && record.results) record.leads = record.results;
    if (!record.ctr && record.impressions && record.clicks) record.ctr = (record.clicks / record.impressions) * 100;
    if (!record.cpc && record.clicks && record.spend) record.cpc = record.spend / record.clicks;
    if (!record.cpm && record.impressions && record.spend) record.cpm = (record.spend / record.impressions) * 1000;
    if (!record.costPerResult && record.leads && record.spend) record.costPerResult = record.spend / record.leads;
    if (!record.frequency && record.reach && record.impressions) record.frequency = record.impressions / record.reach;
    if (!record.audience) record.audience = inferAudience(record.adSetName || record.campaignName);
    if (!record.creativeType) record.creativeType = inferCreative(record.adName);
    if (!record.placement) record.placement = "Unspecified";
    if (!record.device) record.device = "Unspecified";
    if (!record.qualityScore) {
      const clickToLead = record.clicks ? (record.leads ?? 0) / record.clicks : 0;
      record.qualityScore = Math.max(0, Math.min(100, clickToLead * 100));
    }

    return record as UniversalAdRecord;
  }).map((record, index) => {
    const identity = record.campaignName || record.adSetName || record.adName || record.audience || `Row ${index + 1}`;
    record.campaignName = record.campaignName || (record.adSetName ? `${record.adSetName} Campaign` : `${identity}`);
    record.adSetName = record.adSetName || `${record.campaignName} / Ad Set`;
    record.adName = record.adName || `${record.adSetName} / Ad`;
    return record;
  }).filter((record) => record.campaignName || record.adSetName || record.adName);
}

function inferAudience(value?: string) {
  const text = value?.toLowerCase() ?? "";
  if (text.includes("parent")) return "Parents";
  if (text.includes("student")) return "Students";
  if (text.includes("remarket") || text.includes("visitor")) return "Remarketing";
  if (text.includes("lookalike")) return "Lookalike";
  return "Unspecified";
}

function inferCreative(value?: string) {
  const text = value?.toLowerCase() ?? "";
  if (text.includes("video") || text.includes("reel")) return "Video";
  if (text.includes("carousel")) return "Carousel";
  if (text.includes("static") || text.includes("image")) return "Static";
  if (text.includes("lead")) return "Lead Form";
  return "Unspecified";
}
