import type { UniversalAdRecord } from "@/types/ads";
import { aggregate } from "./kpi-engine";
import { effectiveCpl, outcomeValue } from "./chart-intelligence";

export function topWaste(records: UniversalAdRecord[]) {
  return [...records].sort((a, b) => (b.spend - outcomeValue(b) * effectiveCpl(b)) - (a.spend - outcomeValue(a) * effectiveCpl(a))).slice(0, 8);
}

export function growthOpportunities(records: UniversalAdRecord[]) {
  return [...records]
    .filter((record) => record.ctr >= 1 && effectiveCpl(record) > 0)
    .sort((a, b) => effectiveCpl(a) - effectiveCpl(b))
    .slice(0, 8);
}

export function qualityOverview(records: UniversalAdRecord[]) {
  const summary = aggregate(records);
  const clickToLead = summary.clicks ? (summary.leads / summary.clicks) * 100 : 0;
  const landingToLead = summary.landingPageViews ? (summary.leads / summary.landingPageViews) * 100 : 0;
  return [
    { label: "Click to Lead", value: clickToLead },
    { label: "Landing to Lead", value: landingToLead },
    { label: "CTR", value: summary.ctr },
    { label: "Avg Frequency", value: summary.avgFrequency }
  ];
}

export function metricCorrelationRows(records: UniversalAdRecord[]) {
  const metrics: (keyof UniversalAdRecord)[] = ["spend", "clicks", "leads", "ctr", "cpc", "frequency", "costPerResult"];
  return metrics.flatMap((a) => metrics.filter((b) => a !== b).map((b) => ({ pair: `${String(a)} / ${String(b)}`, note: describePair(a, b, records) }))).slice(0, 10);
}

function describePair(a: keyof UniversalAdRecord, b: keyof UniversalAdRecord, records: UniversalAdRecord[]) {
  const highA = [...records].sort((left, right) => (Number(right[a]) || 0) - (Number(left[a]) || 0))[0];
  const highB = [...records].sort((left, right) => (Number(right[b]) || 0) - (Number(left[b]) || 0))[0];
  return highA?.campaignName === highB?.campaignName ? "moves together in top campaign" : "mixed relationship across campaigns";
}
