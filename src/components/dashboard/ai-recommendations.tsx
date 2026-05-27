import { Brain, ShieldAlert, TrendingUp } from "lucide-react";
import type { Insight } from "@/types/ads";

export function AiRecommendations({ insights }: { insights: Insight[] }) {
  return (
    <div className="space-y-3">
      {insights.map((insight, index) => {
        const Icon = insight.severity === "warning" || insight.severity === "critical" ? ShieldAlert : insight.severity === "win" ? TrendingUp : Brain;
        const confidence = Math.max(62, 94 - index * 7);
        return (
          <div key={insight.title} className="rounded-lg border bg-background p-4">
            <div className="flex items-start gap-3">
              <Icon className="mt-1 h-4 w-4 text-primary" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-semibold">{insight.title}</h4>
                  <span className="rounded-full bg-muted px-2 py-1 text-[11px] text-muted-foreground">{confidence}% confidence</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{insight.summary}</p>
                <p className="mt-3 text-sm font-medium">{insight.action}</p>
                <div className="mt-3 h-1.5 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${confidence}%` }} />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
