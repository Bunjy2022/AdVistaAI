"use client";

import { useEffect } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useDashboardStore } from "@/store/dashboard-store";

export function SharedDashboardLoader({ token }: { token: string }) {
  const { setDataset, setError } = useDashboardStore();

  useEffect(() => {
    fetch(`/api/share/${token}`)
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Shared dashboard could not be loaded.");
        setDataset(payload.dataset);
      })
      .catch((error) => setError(error instanceof Error ? error.message : "Shared dashboard could not be loaded."));
  }, [setDataset, setError, token]);

  return <DashboardShell />;
}
