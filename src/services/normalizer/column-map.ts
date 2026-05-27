import type { UniversalAdRecord } from "@/types/ads";
import { fuzzy } from "fast-fuzzy";

type CanonicalKey = keyof UniversalAdRecord;

export const canonicalFields: CanonicalKey[] = [
  "campaignName",
  "adSetName",
  "adName",
  "date",
  "reach",
  "impressions",
  "spend",
  "ctr",
  "cpc",
  "cpm",
  "landingPageViews",
  "leads",
  "results",
  "costPerResult",
  "frequency",
  "clicks",
  "creativeType",
  "audience"
];

export const aliases: Record<CanonicalKey, string[]> = {
  campaignName: ["campaign name", "campaign", "campaign_name", "campaign title", "campaign title/name", "campaignname"],
  adSetName: ["ad set name", "adset name", "ad set", "adset_name", "adset", "ad set title", "adsetname"],
  adName: ["ad name", "ad", "creative", "ad_name", "advertisement name", "ad title", "adname"],
  date: ["date", "day", "reporting starts", "reporting ends", "start date", "end date", "date start", "date stop"],
  reach: ["reach", "people reached"],
  impressions: ["impressions", "impr", "views", "served", "impression"],
  spend: ["amount spent", "amount spent inr", "amount spent (inr)", "amount spent usd", "spend", "spent", "cost", "media spend"],
  ctr: ["ctr", "ctr all", "link ctr", "click-through rate", "outbound ctr", "ctr (link click-through rate)"],
  cpc: ["cpc", "cost per click", "cost per link click", "cost per outbound click"],
  cpm: ["cpm", "cost per 1,000 impressions", "cost per 1000 impressions"],
  landingPageViews: ["landing page views", "lp views", "landing_page_views", "website landing page views"],
  leads: ["leads", "lead", "on-facebook leads", "meta leads", "result", "results", "website leads"],
  results: ["results", "conversions", "outcomes", "leads"],
  costPerResult: ["cost per result", "cost/result", "cpr"],
  frequency: ["frequency", "freq"],
  clicks: ["clicks", "link clicks", "outbound clicks"],
  creativeType: ["creative type", "format", "ad format"],
  audience: ["audience", "audience name", "targeting"],
  placement: ["placement", "publisher platform", "platform", "ad placement"],
  device: ["device", "impression device", "device platform", "platform position"],
  qualityScore: ["quality score", "lead quality", "quality ranking", "conversion quality"]
};

export function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "").trim();
}

function tokenizeHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function similarity(a: string, b: string) {
  const compactA = normalizeHeader(a);
  const compactB = normalizeHeader(b);
  const tokenA = tokenizeHeader(a);
  const tokenB = tokenizeHeader(b);
  const exact = compactA === compactB ? 1 : 0;
  const contains = compactA.includes(compactB) || compactB.includes(compactA) ? 0.92 : 0;
  return Math.max(exact, contains, fuzzy(compactA, compactB), fuzzy(tokenA, tokenB));
}

export function mapColumns(headers: string[], manualMapping?: Record<string, string>) {
  const mapping = new Map<string, CanonicalKey>();

  for (const header of headers) {
    const manualTarget = manualMapping?.[header];
    if (manualTarget && canonicalFields.includes(manualTarget as CanonicalKey)) {
      mapping.set(header, manualTarget as CanonicalKey);
      continue;
    }

    let winner: CanonicalKey | undefined;
    let bestScore = 0;

    for (const [key, candidates] of Object.entries(aliases) as [CanonicalKey, string[]][]) {
      const score = Math.max(...candidates.map((candidate) => similarity(header, candidate)));
      if (score > bestScore) {
        bestScore = score;
        winner = key;
      }
    }

    if (winner && bestScore >= 0.72) {
      mapping.set(header, winner);
    }
  }

  return mapping;
}

export function getColumnDebug(headers: string[]) {
  return headers.map((header) => {
    const candidates = (Object.entries(aliases) as [CanonicalKey, string[]][])
      .map(([field, names]) => ({
        field,
        score: Math.max(...names.map((candidate) => similarity(header, candidate)))
      }))
      .sort((a, b) => b.score - a.score);

    return {
      source: header,
      normalized: normalizeHeader(header),
      bestMatch: candidates[0]?.field,
      confidence: Number((candidates[0]?.score ?? 0).toFixed(3)),
      alternatives: candidates.slice(0, 4)
    };
  });
}

export function toNumber(value: unknown) {
  if (typeof value === "number") return value;
  if (!value) return 0;
  const parsed = Number(String(value).replace(/[₹,$,%\s]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

export const identityColumns: CanonicalKey[] = ["campaignName", "adSetName", "adName"];
export const metricColumns: CanonicalKey[] = ["spend", "impressions", "reach", "clicks", "leads", "results"];

export function missingRequiredColumns(headers: string[]) {
  const mapped = new Set(mapColumns(headers).values());
  const hasIdentity = identityColumns.some((column) => mapped.has(column));
  const hasMetric = metricColumns.some((column) => mapped.has(column));
  return [
    ...(hasIdentity ? [] : ["campaignName or adSetName or adName"]),
    ...(hasMetric ? [] : ["at least one performance metric"])
  ];
}
