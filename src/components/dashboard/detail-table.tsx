"use client";

import { useMemo, useState } from "react";
import type { UniversalAdRecord } from "@/types/ads";
import { formatCurrency, formatNumber, percent } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DetailTable({ data }: { data: UniversalAdRecord[] }) {
  const [sortKey, setSortKey] = useState<keyof UniversalAdRecord>("spend");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const pageSize = 25;
  const sorted = useMemo(() => {
    return [...data].sort((a, b) => {
      const left = a[sortKey];
      const right = b[sortKey];
      const result = typeof left === "number" && typeof right === "number" ? left - right : String(left ?? "").localeCompare(String(right ?? ""));
      return direction === "asc" ? result : -result;
    });
  }, [data, direction, sortKey]);
  const rows = sorted.slice(page * pageSize, page * pageSize + pageSize);
  const headers: { label: string; key: keyof UniversalAdRecord }[] = [
    { label: "Campaign", key: "campaignName" },
    { label: "Ad Set", key: "adSetName" },
    { label: "Ad", key: "adName" },
    { label: "Spend", key: "spend" },
    { label: "Leads", key: "leads" },
    { label: "CTR", key: "ctr" },
    { label: "CPC", key: "cpc" },
    { label: "CPL", key: "costPerResult" },
    { label: "Frequency", key: "frequency" }
  ];
  function toggleSort(key: keyof UniversalAdRecord) {
    if (sortKey === key) setDirection((value) => (value === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setDirection("desc");
    }
  }

  return (
    <div>
      <div className="max-h-[460px] overflow-auto rounded-lg border">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
            <tr>
              {headers.map((header) => (
                <th key={header.key} className="px-3 py-2 font-medium">
                  <button onClick={() => toggleSort(header.key)} className="hover:text-foreground">{header.label}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.campaignName}-${row.adSetName}-${row.adName}-${index}`} className="border-t hover:bg-muted/50">
                <td className="px-3 py-2 font-medium">{row.campaignName}</td>
                <td className="px-3 py-2">{row.adSetName}</td>
                <td className="px-3 py-2">{row.adName}</td>
                <td className="px-3 py-2">{formatCurrency(row.spend)}</td>
                <td className="px-3 py-2"><MetricChip value={formatNumber(row.leads)} tone={row.leads > 0 ? "good" : "bad"} /></td>
                <td className="px-3 py-2"><MetricChip value={percent(row.ctr)} tone={row.ctr >= 1 ? "good" : "bad"} /></td>
                <td className="px-3 py-2">{formatCurrency(row.cpc)}</td>
                <td className="px-3 py-2"><MetricChip value={formatCurrency(row.costPerResult)} tone={row.costPerResult && row.costPerResult < median(sorted.map((item) => item.costPerResult)) ? "good" : "neutral"} /></td>
                <td className="px-3 py-2"><MetricChip value={row.frequency.toFixed(2)} tone={row.frequency >= 3 ? "bad" : "neutral"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
        <span>{formatNumber(sorted.length)} rows · page {page + 1}</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={!page} onClick={() => setPage((value) => Math.max(0, value - 1))}>Previous</Button>
          <Button variant="outline" size="sm" disabled={(page + 1) * pageSize >= sorted.length} onClick={() => setPage((value) => value + 1)}>Next</Button>
        </div>
      </div>
    </div>
  );
}

function MetricChip({ value, tone }: { value: string; tone: "good" | "bad" | "neutral" }) {
  return (
    <span className={cn(
      "inline-flex rounded-full px-2 py-1 text-xs font-medium",
      tone === "good" && "bg-success/10 text-success",
      tone === "bad" && "bg-danger/10 text-danger",
      tone === "neutral" && "bg-muted text-muted-foreground"
    )}>
      {value}
    </span>
  );
}

function median(values: number[]) {
  const sorted = values.filter(Boolean).sort((a, b) => a - b);
  if (!sorted.length) return 0;
  return sorted[Math.floor(sorted.length / 2)];
}
