import { ChartNoAxesColumnIncreasing } from "lucide-react";

export function ChartEmpty({ reason }: { reason: string }) {
  return (
    <div className="flex min-h-[260px] items-center justify-center rounded-lg border border-dashed bg-muted/35 p-6 text-center">
      <div>
        <ChartNoAxesColumnIncreasing className="mx-auto h-7 w-7 text-muted-foreground" />
        <p className="mt-3 text-sm font-medium">Visualization unavailable</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{reason}</p>
      </div>
    </div>
  );
}
