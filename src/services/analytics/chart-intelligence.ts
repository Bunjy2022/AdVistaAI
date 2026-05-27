import type { UniversalAdRecord } from "@/types/ads";

export type ChartValidation = {
  ok: boolean;
  reason?: string;
};

export function hasMetric(records: UniversalAdRecord[], metric: keyof UniversalAdRecord) {
  if (metric === "leads") return records.some((record) => outcomeValue(record) > 0);
  if (metric === "costPerResult") return records.some((record) => effectiveCpl(record) > 0);
  return records.some((record) => Number(record[metric]) > 0);
}

export function uniqueCount(records: UniversalAdRecord[], field: keyof UniversalAdRecord) {
  return new Set(records.map((record) => String(record[field] ?? "").trim()).filter(Boolean)).size;
}

export function variance(records: UniversalAdRecord[], metric: keyof UniversalAdRecord) {
  const values = records.map((record) => {
    if (metric === "leads") return outcomeValue(record);
    if (metric === "costPerResult") return effectiveCpl(record);
    return Number(record[metric]) || 0;
  }).filter((value) => Number.isFinite(value));
  if (values.length < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
}

export function validateChart(records: UniversalAdRecord[], config: {
  minRows?: number;
  metrics?: (keyof UniversalAdRecord)[];
  dimensions?: (keyof UniversalAdRecord)[];
  requireVariance?: (keyof UniversalAdRecord)[];
  message?: string;
}): ChartValidation {
  const minRows = config.minRows ?? 1;
  if (records.length < minRows) {
    return { ok: false, reason: config.message ?? "Not enough rows in the uploaded data for this visualization." };
  }

  const missingMetric = config.metrics?.find((metric) => !hasMetric(records, metric));
  if (missingMetric) {
    return { ok: false, reason: `This dataset does not contain usable ${String(missingMetric)} metrics.` };
  }

  const missingDimension = config.dimensions?.find((dimension) => uniqueCount(records, dimension) < 2);
  if (missingDimension) {
    return { ok: false, reason: `Not enough variation in ${String(missingDimension)} for this visualization.` };
  }

  const flatMetric = config.requireVariance?.find((metric) => variance(records, metric) <= 0);
  if (flatMetric) {
    return { ok: false, reason: `Not enough variation in ${String(flatMetric)} for this visualization.` };
  }

  return { ok: true };
}

export function bestDimension(records: UniversalAdRecord[], candidates: (keyof UniversalAdRecord)[]) {
  return [...candidates].sort((a, b) => uniqueCount(records, b) - uniqueCount(records, a))[0];
}

export function repairHierarchy(record: UniversalAdRecord, index: number): UniversalAdRecord {
  const fallbackIdentity =
    clean(record.campaignName) ||
    clean(record.adSetName) ||
    clean(record.adName) ||
    clean(record.audience) ||
    `Row ${index + 1}`;

  const campaignName =
    clean(record.campaignName) && !isUnassigned(record.campaignName)
      ? record.campaignName
      : clean(record.adSetName) && !isUnassigned(record.adSetName)
        ? `${record.adSetName} Campaign`
        : clean(record.adName) && !isUnassigned(record.adName)
          ? `${record.adName} Campaign`
          : fallbackIdentity;

  const repaired = {
    ...record,
    campaignName,
    adSetName: clean(record.adSetName) && !isUnassigned(record.adSetName) ? record.adSetName : `${campaignName} / Ad Set`,
    adName: clean(record.adName) && !isUnassigned(record.adName) ? record.adName : `${campaignName} / Ad`
  };
  const outcome = outcomeValue(repaired);
  repaired.leads = repaired.leads || outcome;
  repaired.results = repaired.results || outcome;
  repaired.costPerResult = repaired.costPerResult || (outcome ? repaired.spend / outcome : 0);
  return repaired;
}

export function repairRecords(records: UniversalAdRecord[]) {
  return records.map(repairHierarchy);
}

function clean(value?: string) {
  const trimmed = String(value ?? "").trim();
  return trimmed || undefined;
}

function isUnassigned(value: string) {
  return value.toLowerCase().startsWith("unassigned");
}

export function outcomeValue(record: UniversalAdRecord) {
  return record.leads || record.results || record.landingPageViews || record.clicks || 0;
}

export function outcomeLabel(record: UniversalAdRecord) {
  if (record.leads || record.results) return "Leads";
  if (record.landingPageViews) return "Landing Views";
  if (record.clicks) return "Clicks";
  return "Outcomes";
}

export function effectiveCpl(record: UniversalAdRecord) {
  const outcome = outcomeValue(record);
  return record.costPerResult || (outcome ? record.spend / outcome : 0);
}
