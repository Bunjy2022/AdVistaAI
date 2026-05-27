"use client";

import type { UniversalAdRecord } from "@/types/ads";
import { formatNumber, percent } from "@/lib/utils";
import { ChartEmpty } from "./chart-empty";
import { outcomeLabel, outcomeValue, validateChart } from "@/services/analytics/chart-intelligence";

export function FunnelChart({ data }: { data: UniversalAdRecord[] }) {
  const validation = validateChart(data, { minRows: 1, metrics: ["impressions", "clicks", "leads"] });
  if (!validation.ok) return <ChartEmpty reason={validation.reason!} />;
  const totals = data.reduce(
    (acc, row) => ({
      impressions: acc.impressions + row.impressions,
      clicks: acc.clicks + row.clicks,
      landingPageViews: acc.landingPageViews + row.landingPageViews,
      leads: acc.leads + outcomeValue(row),
      results: acc.results + row.results
    }),
    { impressions: 0, clicks: 0, landingPageViews: 0, leads: 0, results: 0 }
  );
  const stages = ([
    ["Impressions", totals.impressions],
    ["Clicks", totals.clicks],
    ["Landing Views", totals.landingPageViews],
    [data[0] ? outcomeLabel(data[0]) : "Outcomes", totals.leads],
    ["Conversions", totals.results || totals.leads]
  ] as [string, number][]).filter(([, value]) => value > 0);
  const leakages = stages.slice(1).map(([label, value], index) => ({
    label,
    drop: stages[index][1] ? 1 - value / stages[index][1] : 0
  }));
  const biggestLeak = leakages.sort((a, b) => b.drop - a.drop)[0];

  return (
    <div className="space-y-4">
      {biggestLeak && (
        <div className="rounded-md border bg-muted/40 p-3 text-sm">
          Biggest leakage: <strong>{biggestLeak.label}</strong> stage drops {percent(biggestLeak.drop * 100)} from the prior step.
        </div>
      )}
      {stages.map(([label, value], index) => {
        const width = Math.max((value / stages[0][1]) * 100, 12);
        const prior = stages[index - 1]?.[1];
        const conversion = prior ? (value / prior) * 100 : 100;
        return (
          <div key={label} className="grid grid-cols-[112px_1fr_92px] items-center gap-3 text-sm">
            <span className="text-muted-foreground">{label}</span>
            <div className="h-12 rounded bg-muted shadow-inner">
              <div
                className="flex h-12 items-center justify-between rounded bg-primary px-3 text-xs font-medium text-primary-foreground transition-all"
                style={{
                  width: `${width}%`,
                  opacity: 1 - index * 0.08,
                  background: "linear-gradient(90deg, hsl(var(--primary)), #2563eb)"
                }}
              >
                <span>{index ? percent(conversion) : "Start"}</span>
              </div>
            </div>
            <strong className="text-right">{formatNumber(value)}</strong>
          </div>
        );
      })}
    </div>
  );
}
