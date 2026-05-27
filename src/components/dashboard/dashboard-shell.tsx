"use client";

import { Download, Filter, Link2, Moon, RotateCcw, Sun } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SegmentedTabs } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { KpiCard } from "./kpi-card";
import { InsightPanel } from "./insight-panel";
import { FunnelChart } from "@/components/charts/funnel-chart";
import { useDashboardStore } from "@/store/dashboard-store";
import type { DashboardMode, Insight, Kpi, UniversalAdRecord } from "@/types/ads";
import { EmptyDashboard } from "./empty-dashboard";
import { buildKpis } from "@/services/analytics/kpi-engine";
import { filterRecords } from "@/services/analytics/filter-records";
import { groupByAdSet, groupByCampaign, groupByDimension } from "@/services/analytics/group-records";
import { generateInsights } from "@/services/ai/insight-engine";
import { DetailTable } from "./detail-table";
import { ChartCard } from "@/components/charts/chart-card";
import {
  BubbleMatrix,
  CorrelationHeatmap,
  ExecutiveSpendLead,
  FatigueAnalysis,
  GroupedBar,
  LeadFlowSankey,
  MetricTrend,
  ScatterMetric
} from "@/components/charts/bi-charts";
import { AiRecommendations } from "./ai-recommendations";
import { MetricStrip } from "./metric-strip";
import { formatCurrency, formatNumber, percent } from "@/lib/utils";
import { growthOpportunities, metricCorrelationRows, qualityOverview, topWaste } from "@/services/analytics/dashboard-selectors";
import { bestDimension, repairRecords, uniqueCount } from "@/services/analytics/chart-intelligence";
import { effectiveCpl } from "@/services/analytics/chart-intelligence";

export function DashboardShell() {
  const { mode, setMode, dataset, filters, setFilters, reset } = useDashboardStore();
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState(filters.search);
  const records = useMemo(() => repairRecords(dataset?.records ?? []), [dataset?.records]);
  const campaigns = useMemo(() => [...new Set(records.map((record) => record.campaignName).filter(Boolean))], [records]);
  const adSets = useMemo(
    () => [...new Set(records.filter((record) => !filters.campaign || record.campaignName === filters.campaign).map((record) => record.adSetName).filter(Boolean))],
    [records, filters.campaign]
  );
  const filtered = useMemo(() => filterRecords(records, filters), [records, filters]);
  const campaignRows = useMemo(() => groupByCampaign(filtered), [filtered]);
  const adSetRows = useMemo(() => groupByAdSet(filtered), [filtered]);
  const audienceRows = useMemo(() => groupByDimension(filtered, bestDimension(filtered, ["audience", "adSetName", "campaignName"])), [filtered]);
  const placementDimension = useMemo(() => bestDimension(filtered, ["placement", "device", "creativeType"]), [filtered]);
  const placementRows = useMemo(() => groupByDimension(filtered, placementDimension), [filtered, placementDimension]);
  const kpis = useMemo(() => buildKpis(filtered, mode), [filtered, mode]);
  const insights = useMemo(
    () => generateInsights(campaignRows, mode === "simple" ? "ceo" : mode === "moderate" ? "marketer" : "analyst"),
    [campaignRows, mode]
  );

  useEffect(() => {
    const handle = window.setTimeout(() => setFilters({ search }), 250);
    return () => window.clearTimeout(handle);
  }, [search, setFilters]);

  function toggleTheme() {
    setDark((value) => {
      document.documentElement.classList.toggle("dark", !value);
      return !value;
    });
  }

  async function exportPdf() {
    const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
    const element = document.getElementById("analytics-workspace");
    if (!element) return;
    const canvas = await html2canvas(element, { scale: 2, backgroundColor: getComputedStyle(document.body).backgroundColor });
    const pdf = new jsPDF("p", "mm", "a4");
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, width, height);
    pdf.save(`${dataset?.fileName ?? "advista-dashboard"}.pdf`);
  }

  async function shareDashboard() {
    const response = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataset, visibility: "private" })
    });
    const payload = await response.json();
    await navigator.clipboard.writeText(`${window.location.origin}${payload.url}`);
  }

  if (!dataset?.records.length) {
    return (
      <main className="min-h-screen bg-background">
        <Header mode={mode} setMode={setMode} dark={dark} toggleTheme={toggleTheme} disabled />
        <EmptyDashboard />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <Header mode={mode} setMode={setMode} dark={dark} toggleTheme={toggleTheme} onExport={exportPdf} onShare={shareDashboard} />

      <div id="analytics-workspace" className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-lg border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">Processed report</p>
              <h2 className="text-lg font-semibold">{dataset.fileName}</h2>
              <p className="text-sm text-muted-foreground">{dataset.rowCount} normalized rows · {dataset.reportLevel} level</p>
            </div>
            <Button variant="outline" onClick={reset}><RotateCcw className="h-4 w-4" />Clear upload</Button>
          </div>
          <details className="mt-4 rounded-md bg-background p-3 text-sm">
            <summary className="cursor-pointer font-medium">Mapped columns</summary>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(dataset.mappedColumns).map(([source, target]) => (
                <div key={source} className="rounded border p-2 text-xs">
                  <span className="text-muted-foreground">{source}</span>
                  <span className="mx-2">→</span>
                  <strong>{target}</strong>
                </div>
              ))}
            </div>
          </details>
        </div>

        <div className="grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-[1fr_210px_210px_150px_150px]">
          <Input placeholder="Search campaigns, ad sets, or ads" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select
            className="h-10 rounded-md border bg-background px-3 text-sm"
            value={filters.campaign ?? ""}
            onChange={(event) => setFilters({ campaign: event.target.value || undefined, adSet: undefined })}
          >
            <option value="">All campaigns</option>
            {campaigns.map((campaign) => <option key={campaign}>{campaign}</option>)}
          </select>
          <select
            className="h-10 rounded-md border bg-background px-3 text-sm"
            value={filters.adSet ?? ""}
            onChange={(event) => setFilters({ adSet: event.target.value || undefined })}
          >
            <option value="">All ad sets</option>
            {adSets.map((adSet) => <option key={adSet}>{adSet}</option>)}
          </select>
          <Input type="date" value={filters.startDate ?? ""} onChange={(event) => setFilters({ startDate: event.target.value || undefined })} />
          <Input type="date" value={filters.endDate ?? ""} onChange={(event) => setFilters({ endDate: event.target.value || undefined })} />
          <Input type="number" placeholder="Min leads" value={filters.minLeads ?? ""} onChange={(event) => setFilters({ minLeads: event.target.value ? Number(event.target.value) : undefined })} />
          <Input type="number" placeholder="Max CPL" value={filters.maxCpl ?? ""} onChange={(event) => setFilters({ maxCpl: event.target.value ? Number(event.target.value) : undefined })} />
          <Input type="number" placeholder="Min CTR" value={filters.minCtr ?? ""} onChange={(event) => setFilters({ minCtr: event.target.value ? Number(event.target.value) : undefined })} />
          <Input type="number" placeholder="Max freq" value={filters.maxFrequency ?? ""} onChange={(event) => setFilters({ maxFrequency: event.target.value ? Number(event.target.value) : undefined })} />
          <Button variant="secondary"><Filter className="h-4 w-4" />Live filters</Button>
        </div>

        {mode === "simple" && <SimpleMode kpis={kpis} campaignRows={campaignRows} insights={insights} onCampaignClick={(campaign) => setFilters({ campaign })} />}
        {mode === "moderate" && <ModerateMode kpis={kpis} filtered={filtered} campaignRows={campaignRows} adSetRows={adSetRows} audienceRows={audienceRows} placementRows={placementRows} placementDimension={placementDimension} insights={insights} />}
        {mode === "extreme" && <ExtremeMode kpis={kpis} filtered={filtered} campaignRows={campaignRows} adSetRows={adSetRows} audienceRows={audienceRows} placementRows={placementRows} placementDimension={placementDimension} insights={insights} />}
      </div>
    </main>
  );
}

function SimpleMode({ kpis, campaignRows, insights, onCampaignClick }: { kpis: Kpi[]; campaignRows: UniversalAdRecord[]; insights: Insight[]; onCampaignClick: (campaign: string) => void }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.slice(0, 4).map((kpi) => <KpiCard key={kpi.label} kpi={kpi} />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <ChartCard title="Best Campaigns" eyebrow="Outcome ranking" tall>
          <ExecutiveSpendLead data={campaignRows} onCampaignClick={onCampaignClick} />
        </ChartCard>
        <ChartCard title="Spend vs Leads Overview" eyebrow="Budget productivity">
          <BubbleMatrix data={campaignRows} />
        </ChartCard>
        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <AiRecommendations insights={insights.slice(0, 3)} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ModerateMode({
  kpis,
  filtered,
  campaignRows,
  adSetRows,
  audienceRows,
  placementRows,
  placementDimension,
  insights
}: {
  kpis: Kpi[];
  filtered: UniversalAdRecord[];
  campaignRows: UniversalAdRecord[];
  adSetRows: UniversalAdRecord[];
  audienceRows: UniversalAdRecord[];
  placementRows: UniversalAdRecord[];
  placementDimension: keyof UniversalAdRecord;
  insights: Insight[];
}) {
  const quality = qualityOverview(filtered).map((item) => ({ label: item.label, value: percent(item.value), tone: item.value > 1 ? "good" as const : "neutral" as const }));
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {kpis.slice(0, 6).map((kpi) => <KpiCard key={kpi.label} kpi={kpi} />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Conversion Funnel" eyebrow="Lead journey"><FunnelChart data={filtered} /></ChartCard>
        <ChartCard title="Spend Trend" eyebrow="Time series"><MetricTrend data={filtered} metric="spend" label="Spend" /></ChartCard>
        <ChartCard title="CTR Trend" eyebrow="Engagement movement"><MetricTrend data={filtered} metric="ctr" label="CTR" /></ChartCard>
        <ChartCard title="Campaign Comparison" eyebrow="Leads and spend"><ExecutiveSpendLead data={campaignRows} /></ChartCard>
        <ChartCard title="Audience Breakdown" eyebrow="Demand segments"><ExecutiveSpendLead data={audienceRows} /></ChartCard>
        <ChartCard title="CPL Comparison" eyebrow="Efficiency"><ExecutiveSpendLead data={[...campaignRows].sort((a, b) => a.costPerResult - b.costPerResult)} /></ChartCard>
        <ChartCard title="Device / Placement Analysis" eyebrow={`Best available: ${String(placementDimension)}`}><ExecutiveSpendLead data={placementRows} /></ChartCard>
        <ChartCard title="Lead Quality Overview" eyebrow="Conversion quality"><MetricStrip items={quality} /></ChartCard>
        <Card className="lg:col-span-2"><CardContent className="p-5"><AiRecommendations insights={insights.slice(0, 4)} /></CardContent></Card>
      </div>
    </div>
  );
}

function ExtremeMode({
  kpis,
  filtered,
  campaignRows,
  adSetRows,
  audienceRows,
  placementRows,
  placementDimension,
  insights
}: {
  kpis: Kpi[];
  filtered: UniversalAdRecord[];
  campaignRows: UniversalAdRecord[];
  adSetRows: UniversalAdRecord[];
  audienceRows: UniversalAdRecord[];
  placementRows: UniversalAdRecord[];
  placementDimension: keyof UniversalAdRecord;
  insights: Insight[];
}) {
  const opportunities = growthOpportunities(campaignRows).map((row) => ({ label: row.campaignName, value: formatCurrency(effectiveCpl(row)), tone: "good" as const }));
  const waste = topWaste(campaignRows).map((row) => ({ label: row.campaignName, value: formatCurrency(row.spend), tone: row.leads ? "neutral" as const : "bad" as const }));
  const correlationRows = metricCorrelationRows(campaignRows);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-7">
        {kpis.map((kpi) => <KpiCard key={kpi.label} kpi={kpi} />)}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard className="xl:col-span-2" title="Bubble Comparison Matrix" eyebrow="Scale vs output"><BubbleMatrix data={campaignRows} /></ChartCard>
        <ChartCard title="Frequency Fatigue Analysis" eyebrow="Saturation risk"><FatigueAnalysis data={campaignRows} /></ChartCard>
        <ChartCard className="xl:col-span-2" title="Correlation Heatmap" eyebrow="Metric relationships"><CorrelationHeatmap data={campaignRows} /></ChartCard>
        <ChartCard title="CTR vs CPL Scatter Plot" eyebrow="Engagement vs cost"><ScatterMetric data={campaignRows} xMetric="ctr" yMetric="costPerResult" title="CTR vs CPL" /></ChartCard>
        <ChartCard title="ROAS Efficiency Matrix" eyebrow="Spend efficiency"><MetricStrip items={opportunities.slice(0, 4)} /></ChartCard>
        <ChartCard className="xl:col-span-2" title="Time-Series Spend Analysis" eyebrow="Budget movement"><MetricTrend data={filtered} metric="spend" label="Spend" /></ChartCard>
        <ChartCard title="Audience Cohort Breakdown" eyebrow={`${uniqueCount(filtered, "audience")} cohorts`}><BubbleMatrix data={audienceRows} /></ChartCard>
        <ChartCard className="xl:col-span-2" title="Creative Fatigue Detection" eyebrow="Creative format risk"><GroupedBar data={filtered} groupKey={uniqueCount(filtered, "creativeType") > 1 ? "creativeType" : "audience"} metric="frequency" title="Frequency" /></ChartCard>
        <ChartCard title="Waste Watchlist" eyebrow="Budget risk"><MetricStrip items={waste.slice(0, 4)} /></ChartCard>
        <ChartCard title="Lead Flow Sankey Diagram" eyebrow={`Campaign to ${String(placementDimension)} to leads`}><LeadFlowSankey data={filtered} /></ChartCard>
        <ChartCard title="Metric Correlation Table" eyebrow="Analyst notes">
          <div className="space-y-2">
            {correlationRows.slice(0, 8).map((row) => <div key={row.pair} className="rounded border p-3 text-sm"><strong>{row.pair}</strong><p className="text-muted-foreground">{row.note}</p></div>)}
          </div>
        </ChartCard>
        <Card className="xl:col-span-3"><CardContent className="p-5"><AiRecommendations insights={insights} /></CardContent></Card>
        <ChartCard className="xl:col-span-3" title="Campaign Performance Table" eyebrow="Sortable records" tall><DetailTable data={filtered.length > 5000 ? filtered.slice(0, 5000) : filtered} /></ChartCard>
      </div>
    </div>
  );
}

function Header({
  mode,
  setMode,
  dark,
  toggleTheme,
  onExport,
  onShare,
  disabled = false
}: {
  mode: DashboardMode;
  setMode: (mode: DashboardMode) => void;
  dark: boolean;
  toggleTheme: () => void;
  onExport?: () => void;
  onShare?: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <div className="text-sm font-medium text-primary">AdVista AI</div>
          <h1 className="text-2xl font-semibold tracking-tight">Education Ads Intelligence</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedTabs<DashboardMode>
            value={mode}
            onValueChange={setMode}
            options={[
              { value: "simple", label: "Simple" },
              { value: "moderate", label: "Moderate" },
              { value: "extreme", label: "Extreme" }
            ]}
          />
          <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="outline" onClick={onExport} disabled={disabled}><Download className="h-4 w-4" />PDF</Button>
          <Button onClick={onShare} disabled={disabled}><Link2 className="h-4 w-4" />Share</Button>
        </div>
      </div>
    </div>
  );
}
