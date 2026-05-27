import type { Kpi, UniversalAdRecord } from "@/types/ads";
import { formatCurrency, formatNumber, percent } from "@/lib/utils";

export function aggregate(records: UniversalAdRecord[]) {
  const totals = records.reduce(
    (acc, record) => ({
      spend: acc.spend + record.spend,
      leads: acc.leads + record.leads,
      reach: acc.reach + record.reach,
      impressions: acc.impressions + record.impressions,
      clicks: acc.clicks + record.clicks,
      landingPageViews: acc.landingPageViews + record.landingPageViews,
      frequencyWeighted: acc.frequencyWeighted + record.frequency * record.impressions
    }),
    { spend: 0, leads: 0, reach: 0, impressions: 0, clicks: 0, landingPageViews: 0, frequencyWeighted: 0 }
  );

  return {
    ...totals,
    cpl: totals.leads ? totals.spend / totals.leads : 0,
    ctr: totals.impressions ? (totals.clicks / totals.impressions) * 100 : 0,
    avgFrequency: totals.impressions ? totals.frequencyWeighted / totals.impressions : 0,
    frequencyRiskCount: records.filter((record) => record.frequency >= 3).length
  };
}

export function buildKpis(records: UniversalAdRecord[], mode: "simple" | "moderate" | "extreme"): Kpi[] {
  const summary = aggregate(records);
  const base: Kpi[] = [
    { label: "Total Spend", value: formatCurrency(summary.spend), delta: "from uploaded report", status: "flat" },
    { label: "Total Leads", value: formatNumber(summary.leads), delta: "normalized results", status: summary.leads > 0 ? "up" : "flat" },
    { label: "Avg CPL", value: formatCurrency(summary.cpl), delta: "spend divided by leads", status: summary.cpl > 0 ? "flat" : "down" },
    { label: "Total Reach", value: formatNumber(summary.reach), delta: "people reached", status: "flat" }
  ];

  if (mode !== "simple") {
    base.push(
      { label: "Average CTR", value: percent(summary.ctr), delta: "clicks over impressions", status: summary.ctr >= 1 ? "up" : "down" },
      { label: "Landing Views", value: formatNumber(summary.landingPageViews), delta: "post-click intent", status: "flat" }
    );
  }

  if (mode === "extreme") {
    base.push({ label: "Frequency Risks", value: formatNumber(summary.frequencyRiskCount), delta: "frequency >= 3", status: summary.frequencyRiskCount ? "down" : "up" });
  }

  return base;
}
