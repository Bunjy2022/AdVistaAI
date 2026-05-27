import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Kpi } from "@/types/ads";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const icons = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: ArrowRight
};

export function KpiCard({ kpi }: { kpi: Kpi }) {
  const Icon = icons[kpi.status];
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{kpi.label}</span>
          <Icon className={cn("h-4 w-4", kpi.status === "down" ? "text-danger" : "text-success")} />
        </div>
        <div className="mt-3 text-2xl font-semibold">{kpi.value}</div>
        <div className={cn("mt-1 text-xs", kpi.status === "down" ? "text-danger" : "text-success")}>{kpi.delta}</div>
      </CardContent>
    </Card>
  );
}
