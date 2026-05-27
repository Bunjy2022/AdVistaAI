import type { ProcessedDataset } from "@/types/ads";

export async function persistDataset(dataset: ProcessedDataset) {
  if (!process.env.DATABASE_URL) return;

  try {
    const { prisma } = await import("@/lib/prisma");
    await prisma.parsedDataset.upsert({
      where: { uploadId: dataset.uploadId },
      update: {
        fileName: dataset.fileName,
        fileType: dataset.fileType,
        reportLevel: dataset.reportLevel,
        rowCount: dataset.rowCount,
        records: dataset.records,
        mappedColumns: dataset.mappedColumns,
        insights: dataset.insights
      },
      create: {
        uploadId: dataset.uploadId,
        fileName: dataset.fileName,
        fileType: dataset.fileType,
        reportLevel: dataset.reportLevel,
        rowCount: dataset.rowCount,
        records: dataset.records,
        mappedColumns: dataset.mappedColumns,
        insights: dataset.insights
      }
    });
  } catch (error) {
    console.warn("Dataset persistence skipped:", error);
  }
}
