export const supportedUploadTypes = {
  spreadsheet: [".xlsx", ".csv"],
  document: [".pdf", ".doc", ".docx"],
  image: [".png", ".jpg", ".jpeg", ".webp"],
  sheet: ["google-sheet-url"]
};

export function classifyUpload(fileName: string) {
  const extension = `.${fileName.split(".").pop()?.toLowerCase() ?? ""}`;
  for (const [kind, extensions] of Object.entries(supportedUploadTypes)) {
    if (extensions.includes(extension)) return kind;
  }
  return "unknown";
}
