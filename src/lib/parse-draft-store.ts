export type ParseDraft = {
  id: string;
  fileName: string;
  fileType: string;
  rows: Record<string, unknown>[];
  headers: string[];
  createdAt: string;
};

const globalForDrafts = globalThis as unknown as { advistaParseDrafts?: Map<string, ParseDraft> };

export const parseDraftStore = globalForDrafts.advistaParseDrafts ?? new Map<string, ParseDraft>();

if (!globalForDrafts.advistaParseDrafts) globalForDrafts.advistaParseDrafts = parseDraftStore;
