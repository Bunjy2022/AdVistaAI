"use client";

import { Maximize2 } from "lucide-react";
import { ReactNode, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ChartCard({
  title,
  eyebrow,
  children,
  className,
  tall = false
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
  tall?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const body = (
    <Card className={cn("overflow-hidden border bg-card/96 shadow-sm transition hover:shadow-md", className)}>
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0 pb-3">
        <div>
          {eyebrow && <div className="text-xs font-medium uppercase text-muted-foreground">{eyebrow}</div>}
          <CardTitle className="mt-1 text-base">{title}</CardTitle>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setExpanded(true)} aria-label={`Expand ${title}`}>
          <Maximize2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className={cn("min-h-[300px]", tall && "min-h-[420px]")}>{children}</CardContent>
    </Card>
  );

  return (
    <>
      {body}
      {expanded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur">
          <div className="w-full max-w-6xl">
            <Card className="max-h-[88vh] overflow-auto">
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>{title}</CardTitle>
                <Button variant="outline" onClick={() => setExpanded(false)}>Close</Button>
              </CardHeader>
              <CardContent className="h-[640px]">{children}</CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
