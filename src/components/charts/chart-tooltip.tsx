import { formatCurrency, percent } from "@/lib/utils";

type TooltipPayload = {
  payload?: {
    campaignName?: string;
    adSetName?: string;
    adName?: string;
    spend?: number;
    leads?: number;
    ctr?: number;
    cpc?: number;
    costPerResult?: number;
    frequency?: number;
    insight?: string;
  };
};

export function ChartTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;

  return (
    <div className="w-64 rounded-lg border bg-background p-3 text-xs shadow-xl">
      <div className="font-semibold text-foreground">{row.campaignName}</div>
      <div className="mt-1 text-muted-foreground">{row.adSetName} · {row.adName}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <span>Spend</span>
        <strong className="text-right">{formatCurrency(row.spend ?? 0)}</strong>
        <span>Leads</span>
        <strong className="text-right">{row.leads ?? 0}</strong>
        <span>CTR</span>
        <strong className="text-right">{percent(row.ctr ?? 0)}</strong>
        <span>CPL</span>
        <strong className="text-right">{formatCurrency(row.costPerResult ?? 0)}</strong>
        <span>CPC</span>
        <strong className="text-right">{formatCurrency(row.cpc ?? 0)}</strong>
        <span>Frequency</span>
        <strong className="text-right">{(row.frequency ?? 0).toFixed(2)}</strong>
      </div>
    </div>
  );
}
