import type { UniversalAdRecord } from "@/types/ads";
import { repairHierarchy } from "./chart-intelligence";
import { effectiveCpl, outcomeValue } from "./chart-intelligence";

export function groupByCampaign(records: UniversalAdRecord[]) {
  const map = new Map<string, UniversalAdRecord>();
  for (const [index, source] of records.entries()) {
    const record = repairHierarchy(source, index);
    const key = record.campaignName;
    const current = map.get(key);
    if (!current) {
      map.set(key, { ...record, campaignName: key });
      continue;
    }
    current.spend += record.spend;
    current.reach += record.reach;
    current.impressions += record.impressions;
    current.clicks += record.clicks;
    current.leads += outcomeValue(record);
    current.results += outcomeValue(record);
    current.landingPageViews += record.landingPageViews;
    current.ctr = current.impressions ? (current.clicks / current.impressions) * 100 : 0;
    current.cpc = current.clicks ? current.spend / current.clicks : 0;
    current.cpm = current.impressions ? (current.spend / current.impressions) * 1000 : 0;
    current.costPerResult = current.leads ? current.spend / current.leads : effectiveCpl(current);
    current.frequency = current.reach ? current.impressions / current.reach : 0;
    current.qualityScore = current.clicks ? (current.leads / current.clicks) * 100 : 0;
  }
  return [...map.values()].sort((a, b) => b.leads - a.leads);
}

export function groupByAdSet(records: UniversalAdRecord[]) {
  return [...records.reduce((map, source, index) => {
    const record = repairHierarchy(source, index);
    const key = `${record.campaignName} / ${record.adSetName}`;
    const current = map.get(key) ?? { ...record, campaignName: key };
    if (map.has(key)) {
      current.spend += record.spend;
      current.leads += outcomeValue(record);
      current.clicks += record.clicks;
      current.impressions += record.impressions;
      current.ctr = current.impressions ? (current.clicks / current.impressions) * 100 : 0;
      current.cpc = current.clicks ? current.spend / current.clicks : 0;
    }
    map.set(key, current);
    return map;
  }, new Map<string, UniversalAdRecord>()).values()];
}

export function groupByDimension(records: UniversalAdRecord[], dimension: keyof UniversalAdRecord) {
  const map = new Map<string, UniversalAdRecord>();
  records.forEach((source, index) => {
    const record = repairHierarchy(source, index);
    const key = String(record[dimension] || "Unspecified");
    const current = map.get(key);
    if (!current) {
      map.set(key, { ...record, campaignName: key });
      return;
    }
    current.spend += record.spend;
    current.reach += record.reach;
    current.impressions += record.impressions;
    current.clicks += record.clicks;
    current.leads += outcomeValue(record);
    current.results += outcomeValue(record);
    current.landingPageViews += record.landingPageViews;
    current.ctr = current.impressions ? (current.clicks / current.impressions) * 100 : 0;
    current.cpc = current.clicks ? current.spend / current.clicks : 0;
    current.cpm = current.impressions ? (current.spend / current.impressions) * 1000 : 0;
    current.costPerResult = current.leads ? current.spend / current.leads : 0;
    current.frequency = current.reach ? current.impressions / current.reach : 0;
  });
  return [...map.values()].sort((a, b) => b.leads - a.leads);
}
