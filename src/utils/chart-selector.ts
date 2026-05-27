import type { UniversalAdRecord } from "@/types/ads";

export type RecommendedChart = "horizontal-bar" | "line" | "funnel" | "bubble" | "heatmap";

export function recommendCharts(records: UniversalAdRecord[]): RecommendedChart[] {
  const hasDates = records.some((record) => record.date);
  const hasFunnel = records.some((record) => record.impressions && record.clicks && record.leads);
  const hasSpendAndLeads = records.some((record) => record.spend && record.leads);

  return [
    "horizontal-bar",
    ...(hasDates ? (["line"] as const) : []),
    ...(hasFunnel ? (["funnel"] as const) : []),
    ...(hasSpendAndLeads ? (["bubble"] as const) : []),
    "heatmap"
  ];
}
