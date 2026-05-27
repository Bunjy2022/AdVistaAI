import type { UniversalAdRecord } from "@/types/ads";

export function Heatmap({ data }: { data: UniversalAdRecord[] }) {
  const metrics = ["ctr", "cpc", "cpm", "frequency", "costPerResult"] as const;
  const max = Math.max(...data.flatMap((row) => metrics.map((metric) => Number(row[metric]) || 0)), 1);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[620px]">
        <div className="grid grid-cols-[150px_repeat(5,1fr)] gap-2 text-xs text-muted-foreground">
          <span>Campaign</span>
          {metrics.map((metric) => <span key={metric}>{metric}</span>)}
        </div>
        <div className="mt-2 space-y-2">
          {data.map((row) => (
            <div key={row.campaignName} className="grid grid-cols-[150px_repeat(5,1fr)] gap-2">
              <span className="truncate text-sm font-medium">{row.campaignName}</span>
              {metrics.map((metric) => {
                const value = Number(row[metric]) || 0;
                const intensity = Math.max(value / max, 0.12);
                return (
                  <div
                    key={metric}
                    className="rounded p-2 text-center text-xs"
                    style={{
                      backgroundColor: `color-mix(in srgb, hsl(var(--primary)) ${intensity * 100}%, hsl(var(--muted)))`
                    }}
                  >
                    {value.toFixed(metric === "frequency" || metric === "ctr" ? 2 : 0)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
