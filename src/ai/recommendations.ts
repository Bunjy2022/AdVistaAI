import type { UniversalAdRecord } from "@/types/ads";

export function recommendOptimizations(records: UniversalAdRecord[]) {
  return records.map((record) => {
    if (record.frequency > 3) return `${record.campaignName}: refresh creatives to reduce fatigue.`;
    if (record.costPerResult > 1000) return `${record.campaignName}: pause weak ads and rebuild the landing page promise.`;
    if (record.ctr > 2.5 && record.costPerResult < 500) return `${record.campaignName}: increase budget in 10-15% increments.`;
    return `${record.campaignName}: continue monitoring before making a budget move.`;
  });
}
