export type DashboardMode = "simple" | "moderate" | "extreme";
export type InsightAudience = "ceo" | "marketer" | "analyst";
export type InsightSeverity = "win" | "info" | "warning" | "critical";
export type UploadStatus = "idle" | "validating" | "uploading" | "parsing" | "normalizing" | "insights" | "ready" | "error";
export type ReportLevel = "campaign" | "adset" | "ad" | "unknown";

export type UniversalAdRecord = {
  campaignName: string;
  adSetName: string;
  adName: string;
  date?: string;
  reach: number;
  impressions: number;
  spend: number;
  ctr: number;
  cpc: number;
  cpm: number;
  landingPageViews: number;
  leads: number;
  results: number;
  costPerResult: number;
  frequency: number;
  clicks: number;
  creativeType?: string;
  audience?: string;
  placement?: string;
  device?: string;
  qualityScore?: number;
};

export type UploadIssue = {
  field?: string;
  message: string;
};

export type Insight = {
  title: string;
  summary: string;
  action: string;
  audience: InsightAudience;
  severity: InsightSeverity;
};

export type Kpi = {
  label: string;
  value: string;
  delta: string;
  status: "up" | "down" | "flat";
};

export type ProcessedDataset = {
  uploadId: string;
  fileName: string;
  fileType: string;
  reportLevel: ReportLevel;
  rowCount: number;
  records: UniversalAdRecord[];
  mappedColumns: Record<string, string>;
  missingColumns: string[];
  insights: Insight[];
  createdAt: string;
};
