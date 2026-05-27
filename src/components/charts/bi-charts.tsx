"use client";

import type { EChartsOption } from "echarts";
import type { UniversalAdRecord } from "@/types/ads";
import { EChart, baseGrid, chartPalette } from "./echarts-base";
import { formatCurrency } from "@/lib/utils";
import { ChartEmpty } from "./chart-empty";
import { effectiveCpl, outcomeLabel, outcomeValue, validateChart, variance } from "@/services/analytics/chart-intelligence";

function short(value: string, length = 22) {
  return value.length > length ? `${value.slice(0, length - 1)}...` : value;
}

function tooltipLine(label: string, value: string | number) {
  return `<div style="display:flex;justify-content:space-between;gap:18px;"><span style="color:#64748b">${label}</span><b>${value}</b></div>`;
}

function richTooltip(params: any) {
  const data = Array.isArray(params) ? params[0]?.data : params.data;
  const row = data?.row ?? data;
  if (!row) return "";
  return `<div style="min-width:220px">
    <b>${row.campaignName ?? row.name}</b>
    ${tooltipLine("Ad set", row.adSetName ?? "All")}
    ${tooltipLine("Ad", row.adName ?? "All")}
    ${tooltipLine("Spend", formatCurrency(row.spend ?? 0))}
    ${tooltipLine(outcomeLabel(row), outcomeValue(row))}
    ${tooltipLine("CTR", `${Number(row.ctr ?? 0).toFixed(2)}%`)}
    ${tooltipLine("CPC", formatCurrency(row.cpc ?? 0))}
    ${tooltipLine("CPM", formatCurrency(row.cpm ?? 0))}
    ${tooltipLine("Frequency", Number(row.frequency ?? 0).toFixed(2))}
  </div>`;
}

export function ExecutiveSpendLead({ data, onCampaignClick }: { data: UniversalAdRecord[]; onCampaignClick?: (name: string) => void }) {
  const outcomeName = data[0] ? outcomeLabel(data[0]) : "Outcomes";
  const option: EChartsOption = {
    color: chartPalette,
    grid: baseGrid(72, 26, 44, 28),
    tooltip: { trigger: "axis", confine: true, formatter: richTooltip },
    legend: { bottom: 0, itemWidth: 10, itemHeight: 10 },
    xAxis: { type: "category", data: data.map((row) => short(row.campaignName)), axisLabel: { interval: 0, rotate: data.length > 5 ? 28 : 0 } },
    yAxis: [{ type: "value", name: "Spend" }, { type: "value", name: outcomeName }],
    series: [
      { name: "Spend", type: "bar", data: data.map((row) => ({ value: row.spend, row })), barMaxWidth: 28, itemStyle: { borderRadius: [5, 5, 0, 0] } },
      { name: outcomeName, type: "line", yAxisIndex: 1, smooth: true, data: data.map((row) => ({ value: outcomeValue(row), row })), symbolSize: 8 }
    ]
  };
  return <EChart option={option} height={330} onEvents={{ click: (event: any) => event?.data?.row?.campaignName && onCampaignClick?.(event.data.row.campaignName) }} />;
}

export function MetricTrend({ data, metric, label }: { data: UniversalAdRecord[]; metric: keyof UniversalAdRecord; label: string }) {
  const validation = validateChart(data, { minRows: 2, metrics: [metric], requireVariance: [metric] });
  if (!validation.ok) return <ChartEmpty reason={validation.reason!} />;
  const byDate = new Map<string, number>();
  data.forEach((row, index) => {
    const key = parseDateKey(row.date) || `Row ${index + 1}`;
    byDate.set(key, (byDate.get(key) ?? 0) + (Number(row[metric]) || 0));
  });
  const labels = [...byDate.keys()].sort();
  const values = labels.map((key) => byDate.get(key) ?? 0);
  const option: EChartsOption = {
    color: chartPalette,
    grid: baseGrid(54, 24, labels.length > 8 ? 64 : 38, 18),
    tooltip: { trigger: "axis", confine: true },
    dataZoom: labels.length > 14 ? [{ type: "inside" }, { type: "slider", height: 18, bottom: 8 }] : undefined,
    xAxis: { type: "category", data: labels, axisLabel: { hideOverlap: true, rotate: labels.length > 8 ? 28 : 0 } },
    yAxis: { type: "value", name: label },
    series: [{ name: label, type: "line", smooth: labels.length > 6, areaStyle: { opacity: 0.16, color: "rgba(15,159,154,.16)" }, data: values, symbolSize: 7 }]
  };
  return <EChart option={option} height={310} />;
}

export function BubbleMatrix({ data }: { data: UniversalAdRecord[] }) {
  const validation = validateChart(data, { minRows: 1, metrics: ["spend", "leads"] });
  if (!validation.ok) return <ChartEmpty reason={validation.reason!} />;
  const sizes = data.map((row) => row.reach || row.impressions || row.ctr || 1);
  const minSize = Math.min(...sizes);
  const maxSize = Math.max(...sizes);
  const outcomeName = data[0] ? outcomeLabel(data[0]) : "Outcomes";
  const cpls = data.map(effectiveCpl).filter(Boolean);
  const maxCpl = Math.max(...cpls, 1);
  const option: EChartsOption = {
    grid: baseGrid(64, 32, 46, 24),
    tooltip: { trigger: "item", confine: true, formatter: richTooltip },
    visualMap: { min: 0, max: maxCpl, dimension: 3, orient: "horizontal", bottom: 0, left: "center", inRange: { color: ["#0f9f9a", "#f59e0b", "#ef4444"] }, text: ["High CPL", "Low CPL"] },
    xAxis: { type: "log", name: "Spend", min: "dataMin", max: "dataMax" },
    yAxis: { type: "value", name: outcomeName, scale: true, min: 0 },
    series: [{
      name: "Campaigns",
      type: "scatter",
      symbolSize: (value: number[]) => normalizeRadius(value[2], minSize, maxSize),
      data: data.map((row) => {
        const cpl = effectiveCpl(row);
        return { value: [Math.max(row.spend, 1), outcomeValue(row), row.reach || row.impressions || row.ctr || 1, cpl], row };
      }),
      emphasis: { focus: "series", scale: 1.14 }
    }]
  };
  return <EChart option={option} height={340} />;
}

export function ScatterMetric({ data, xMetric, yMetric, title }: { data: UniversalAdRecord[]; xMetric: keyof UniversalAdRecord; yMetric: keyof UniversalAdRecord; title: string }) {
  const validation = validateChart(data, { minRows: 1, metrics: [xMetric, yMetric] });
  if (!validation.ok) return <ChartEmpty reason={validation.reason!} />;
  const points = data.map((row, index) => {
    const jitter = ((index % 5) - 2) * 0.012;
    return {
      x: metricValue(row, xMetric) * (1 + jitter),
      y: metricValue(row, yMetric) * (1 - jitter),
      row
    };
  });
  const regression = regressionLine(points.map((point) => [point.x, point.y]));
  const avgX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const avgY = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  const option: EChartsOption = {
    color: chartPalette,
    grid: baseGrid(64, 32, 46, 24),
    tooltip: { trigger: "item", confine: true, formatter: richTooltip },
    xAxis: { type: "value", name: String(xMetric), scale: true },
    yAxis: { type: "value", name: String(yMetric), scale: true },
    graphic: [
      { type: "line", left: "50%", top: 40, bottom: 45, shape: { x1: 0, y1: 0, x2: 0, y2: 240 }, style: { stroke: "rgba(100,116,139,.22)", lineDash: [5, 5] } },
      { type: "line", left: 64, right: 32, top: "50%", shape: { x1: 0, y1: 0, x2: 640, y2: 0 }, style: { stroke: "rgba(100,116,139,.22)", lineDash: [5, 5] } }
    ],
    series: [
      { name: title, type: "scatter", symbolSize: 15, data: points.map((point) => ({ value: [point.x, point.y, point.row.reach], row: point.row })) },
      { name: "Regression", type: "line", showSymbol: false, data: regression, lineStyle: { type: "dashed", width: 2 }, tooltip: { show: false }, markLine: { silent: true, data: [{ xAxis: avgX }, { yAxis: avgY }] } }
    ]
  };
  return <EChart option={option} height={320} />;
}

export function GroupedBar({ data, groupKey, metric, title }: { data: UniversalAdRecord[]; groupKey: "audience" | "placement" | "device" | "creativeType"; metric: keyof UniversalAdRecord; title: string }) {
  const validation = validateChart(data, { minRows: 1, metrics: [metric] });
  if (!validation.ok) return <ChartEmpty reason={groupKey === "placement" ? "This dataset does not contain placement-level variation." : validation.reason!} />;
  const groups = new Map<string, number>();
  data.forEach((row) => {
    const key = row[groupKey] || "Unspecified";
    groups.set(key, (groups.get(key) ?? 0) + (Number(row[metric]) || 0));
  });
  const entries = [...groups.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  const option: EChartsOption = {
    color: chartPalette,
    grid: baseGrid(96, 24, 28, 18),
    tooltip: { trigger: "axis", confine: true },
    xAxis: { type: "value" },
    yAxis: { type: "category", data: entries.map(([name]) => short(name, 26)), axisLabel: { width: 90, overflow: "truncate" } },
    series: [{ name: title, type: "bar", data: entries.map(([, value]) => value), barMaxWidth: 24, itemStyle: { borderRadius: [0, 5, 5, 0], color: { type: "linear", x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: "#0f9f9a" }, { offset: 1, color: "#2563eb" }] } } }]
  };
  return <EChart option={option} height={Math.max(280, entries.length * 34 + 90)} />;
}

export function FatigueAnalysis({ data }: { data: UniversalAdRecord[] }) {
  const validation = validateChart(data, { minRows: 2, metrics: ["frequency", "ctr"], requireVariance: ["frequency"] });
  if (!validation.ok) return <ChartEmpty reason={validation.reason!} />;
  const sorted = [...data].sort((a, b) => b.frequency - a.frequency).slice(0, 14);
  const option: EChartsOption = {
    color: ["#ef4444", "#0f9f9a"],
    grid: baseGrid(112, 28, 40, 24),
    tooltip: { trigger: "axis", confine: true, formatter: richTooltip },
    legend: { bottom: 0 },
    xAxis: { type: "value" },
    yAxis: { type: "category", data: sorted.map((row) => short(row.campaignName, 28)) },
    series: [
      { name: "Frequency", type: "bar", data: sorted.map((row) => ({ value: row.frequency, row })), barMaxWidth: 18 },
      { name: "CTR", type: "line", data: sorted.map((row) => ({ value: row.ctr, row })), smooth: true }
    ]
  };
  return <EChart option={option} height={Math.max(320, sorted.length * 30 + 90)} />;
}

export function LeadFlowSankey({ data }: { data: UniversalAdRecord[] }) {
  const validation = validateChart(data, { minRows: 1, metrics: ["clicks", "leads"] });
  if (!validation.ok) return <ChartEmpty reason={validation.reason!} />;
  const top = [...data].sort((a, b) => outcomeValue(b) - outcomeValue(a)).slice(0, 6);
  const nodeNames = new Set<string>();
  const links: { source: string; target: string; value: number }[] = [];
  top.forEach((row) => {
    const campaign = row.campaignName;
    const audience = row.audience || row.adSetName || "Audience";
    nodeNames.add(campaign);
    nodeNames.add(audience);
    nodeNames.add("Clicks");
    nodeNames.add(outcomeLabel(row));
    links.push({ source: campaign, target: audience, value: Math.max(row.impressions || row.reach || row.clicks, 1) });
    links.push({ source: audience, target: "Clicks", value: Math.max(row.clicks, 1) });
    links.push({ source: "Clicks", target: outcomeLabel(row), value: Math.max(outcomeValue(row), 1) });
  });
  const option: EChartsOption = {
    tooltip: { trigger: "item", confine: true },
    series: [{
      type: "sankey",
      nodeWidth: 24,
      nodeGap: 14,
      layoutIterations: 64,
      emphasis: { focus: "adjacency" },
      data: [...nodeNames].map((name) => ({ name })),
      links,
      lineStyle: { color: "gradient", curveness: 0.55, opacity: 0.42 }
    }]
  };
  return <EChart option={option} height={380} />;
}

export function CorrelationHeatmap({ data }: { data: UniversalAdRecord[] }) {
  const candidateMetrics: (keyof UniversalAdRecord)[] = ["spend", "reach", "impressions", "clicks", "leads", "ctr", "cpc", "cpm", "frequency", "costPerResult"];
  const metrics = candidateMetrics.filter((metric) => variance(data, metric) > 0);
  if (metrics.length < 2 || data.length < 3) return <ChartEmpty reason="Not enough metric variation for a meaningful correlation heatmap." />;
  function corr(a: keyof UniversalAdRecord, b: keyof UniversalAdRecord) {
    const pairs = data.map((row) => [metricValue(row, a), metricValue(row, b)]).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
    const xs = rank(pairs.map(([x]) => x));
    const ys = rank(pairs.map(([, y]) => y));
    const avgX = xs.reduce((sum, value) => sum + value, 0) / Math.max(xs.length, 1);
    const avgY = ys.reduce((sum, value) => sum + value, 0) / Math.max(ys.length, 1);
    const numerator = xs.reduce((sum, x, index) => sum + (x - avgX) * (ys[index] - avgY), 0);
    const denomX = Math.sqrt(xs.reduce((sum, x) => sum + (x - avgX) ** 2, 0));
    const denomY = Math.sqrt(ys.reduce((sum, y) => sum + (y - avgY) ** 2, 0));
    return denomX && denomY ? numerator / (denomX * denomY) : 0;
  }
  const option: EChartsOption = {
    tooltip: { position: "top", confine: true, formatter: (params: any) => `${metrics[params.data[1]]} ↔ ${metrics[params.data[0]]}<br/><b>${params.data[2]}</b>` },
    grid: baseGrid(82, 24, 82, 24),
    xAxis: { type: "category", data: metrics, axisLabel: { rotate: 35 } },
    yAxis: { type: "category", data: metrics },
    visualMap: { min: -1, max: 1, calculable: true, orient: "horizontal", bottom: 0, left: "center", inRange: { color: ["#ef4444", "#f8fafc", "#0f9f9a"] } },
    series: [{ type: "heatmap", data: metrics.flatMap((x, xi) => metrics.map((y, yi) => [xi, yi, Number(corr(x, y).toFixed(2))])), label: { show: true, fontSize: 10 } }]
  };
  return <EChart option={option} height={390} />;
}

function normalizeRadius(value: number, min: number, max: number) {
  if (max === min) return 26;
  return 14 + ((value - min) / (max - min)) * 44;
}

function parseDateKey(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
}

function regressionLine(points: [number, number][]) {
  if (points.length < 2) return [];
  const meanX = points.reduce((sum, [x]) => sum + x, 0) / points.length;
  const meanY = points.reduce((sum, [, y]) => sum + y, 0) / points.length;
  const numerator = points.reduce((sum, [x, y]) => sum + (x - meanX) * (y - meanY), 0);
  const denominator = points.reduce((sum, [x]) => sum + (x - meanX) ** 2, 0);
  const slope = denominator ? numerator / denominator : 0;
  const intercept = meanY - slope * meanX;
  const xs = points.map(([x]) => x).sort((a, b) => a - b);
  return [[xs[0], slope * xs[0] + intercept], [xs[xs.length - 1], slope * xs[xs.length - 1] + intercept]];
}

function rank(values: number[]) {
  const sorted = [...values].map((value, index) => ({ value, index })).sort((a, b) => a.value - b.value);
  const ranks = Array(values.length).fill(0);
  sorted.forEach((item, index) => ranks[item.index] = index + 1);
  return ranks;
}

function metricValue(row: UniversalAdRecord, metric: keyof UniversalAdRecord) {
  if (metric === "leads") return outcomeValue(row);
  if (metric === "costPerResult") return effectiveCpl(row);
  return Number(row[metric]) || 0;
}
