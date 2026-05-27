import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export function MetricStrip({ items }: { items: { label: string; value: string; tone?: "good" | "bad" | "neutral" }[] }) {
  if (!items.length) {
    return (
      <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        No watchlist items were detected for this dataset.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.tone === "good" ? ArrowUpRight : item.tone === "bad" ? ArrowDownRight : Minus;
        return (
          <div key={item.label} className="min-w-0 overflow-hidden rounded-lg border bg-card p-4 shadow-sm">
            <div className="flex min-w-0 items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="min-w-0 truncate" title={item.label}>{item.label}</span>
              <Icon className={cn("h-4 w-4 shrink-0", item.tone === "good" && "text-success", item.tone === "bad" && "text-danger")} />
            </div>
            <div className="mt-2 max-w-full truncate text-[clamp(1.15rem,2.4vw,1.65rem)] font-semibold leading-tight" title={item.value}>
              {item.value}
            </div>
          </div>
        );
      })}
    </div>
  );
}
