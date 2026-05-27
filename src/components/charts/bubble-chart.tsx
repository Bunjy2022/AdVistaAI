"use client";

import { ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from "recharts";
import { ChartTooltip } from "./chart-tooltip";
import type { UniversalAdRecord } from "@/types/ads";

export function SpendLeadBubble({ data }: { data: UniversalAdRecord[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ScatterChart margin={{ top: 16, right: 16, bottom: 16, left: 8 }}>
        <XAxis dataKey="spend" name="Spend" tickLine={false} axisLine={false} />
        <YAxis dataKey="leads" name="Leads" tickLine={false} axisLine={false} />
        <ZAxis dataKey="reach" range={[80, 700]} />
        <Tooltip content={<ChartTooltip />} cursor={{ strokeDasharray: "3 3" }} />
        <Scatter data={data} fill="hsl(var(--primary))" fillOpacity={0.72} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}
