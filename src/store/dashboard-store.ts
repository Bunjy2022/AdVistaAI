"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DashboardMode, ProcessedDataset, UploadStatus } from "@/types/ads";
import type { DashboardFilters } from "@/services/analytics/filter-records";

type DashboardState = {
  mode: DashboardMode;
  dataset?: ProcessedDataset;
  status: UploadStatus;
  error?: string;
  progress: number;
  filters: DashboardFilters;
  setMode: (mode: DashboardMode) => void;
  setDataset: (dataset: ProcessedDataset) => void;
  setStatus: (status: UploadStatus, progress?: number) => void;
  setError: (error: string) => void;
  setFilters: (filters: Partial<DashboardFilters>) => void;
  reset: () => void;
};

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      mode: "simple",
      dataset: undefined,
      status: "idle",
      error: undefined,
      progress: 0,
      filters: { search: "" },
      setMode: (mode) => set({ mode }),
      setDataset: (dataset) => set({ dataset, status: "ready", progress: 100, error: undefined, filters: { search: "" } }),
      setStatus: (status, progress = 0) => set({ status, progress, error: undefined }),
      setError: (error) => set({ status: "error", error, progress: 0 }),
      setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
      reset: () => set({ dataset: undefined, status: "idle", error: undefined, progress: 0, filters: { search: "" } })
    }),
    {
      name: "advista-dataset",
      partialize: (state) => ({ dataset: state.dataset, mode: state.mode })
    }
  )
);
