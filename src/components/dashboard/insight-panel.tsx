import { Lightbulb, TriangleAlert, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Insight } from "@/types/ads";

const iconMap = {
  win: Trophy,
  info: Lightbulb,
  warning: TriangleAlert,
  critical: TriangleAlert
};

export function InsightPanel({ insights }: { insights: Insight[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Storyline</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.map((insight) => {
          const Icon = iconMap[insight.severity];
          return (
            <div key={insight.title} className="rounded-md border bg-background p-4">
              <div className="flex gap-3">
                <Icon className="mt-0.5 h-4 w-4 text-primary" />
                <div>
                  <h4 className="text-sm font-semibold">{insight.title}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{insight.summary}</p>
                  <p className="mt-3 text-sm font-medium">{insight.action}</p>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
