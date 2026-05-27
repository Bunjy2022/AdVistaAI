import type { UniversalAdRecord } from "@/types/ads";

export type DashboardFilters = {
  search: string;
  campaign?: string;
  adSet?: string;
  startDate?: string;
  endDate?: string;
  minLeads?: number;
  maxCpl?: number;
  minCtr?: number;
  maxFrequency?: number;
};

export function filterRecords(records: UniversalAdRecord[], filters: DashboardFilters) {
  const query = filters.search.trim().toLowerCase();
  return records.filter((record) => {
    const haystack = [record.campaignName, record.adSetName, record.adName].join(" ").toLowerCase();
    const cpl = record.leads ? record.spend / record.leads : record.costPerResult;
    return (
      (!query || haystack.includes(query)) &&
      (!filters.campaign || record.campaignName === filters.campaign) &&
      (!filters.adSet || record.adSetName === filters.adSet) &&
      (!filters.startDate || !record.date || record.date >= filters.startDate) &&
      (!filters.endDate || !record.date || record.date <= filters.endDate) &&
      (!filters.minLeads || record.leads >= filters.minLeads) &&
      (!filters.maxCpl || cpl <= filters.maxCpl) &&
      (!filters.minCtr || record.ctr >= filters.minCtr) &&
      (!filters.maxFrequency || record.frequency <= filters.maxFrequency)
    );
  });
}
