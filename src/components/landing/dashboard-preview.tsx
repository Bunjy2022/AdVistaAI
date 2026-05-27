"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { FileCheck2, Rows3, WandSparkles } from "lucide-react";

export function DashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15 }}
      className="glass-panel rounded-lg border p-3 shadow-glow"
    >
      <div className="mb-3 flex items-center justify-between px-2">
        <div>
          <div className="text-sm font-semibold">Upload-dependent workflow</div>
          <div className="text-xs text-muted-foreground">No analytics are generated until your report is processed</div>
        </div>
        <Badge>Real data only</Badge>
      </div>
      <div className="grid gap-3">
        {[
          ["Validate file", "Excel, CSV, PDF, DOCX, image, or Google Sheet", FileCheck2],
          ["Normalize schema", "Campaign, ad set, and ad metrics are mapped", Rows3],
          ["Generate intelligence", "KPIs, charts, filters, and insights appear after success", WandSparkles]
        ].map(([title, text, Icon]) => (
          <div key={String(title)} className="rounded-md border bg-background/80 p-4">
            <div className="flex items-start gap-3">
              <Icon className="mt-0.5 h-4 w-4 text-primary" />
              <div>
                <strong className="text-sm">{String(title)}</strong>
                <p className="mt-1 text-xs text-muted-foreground">{String(text)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
