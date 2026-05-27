import type { ProcessedDataset } from "@/types/ads";

type SharedDashboard = {
  token: string;
  visibility: "public" | "private";
  dataset: ProcessedDataset;
  createdAt: string;
};

const globalForShares = globalThis as unknown as { advistaShares?: Map<string, SharedDashboard> };

export const shareStore = globalForShares.advistaShares ?? new Map<string, SharedDashboard>();

if (!globalForShares.advistaShares) globalForShares.advistaShares = shareStore;
