import Link from "next/link";
import { FileSpreadsheet, FileText, ImageIcon, Link as LinkIcon, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UploadZone } from "@/components/upload/upload-zone";

export function EmptyDashboard() {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.86fr_1.14fr] lg:px-8">
      <div>
        <p className="text-sm font-medium text-primary">No report uploaded yet</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Upload a report to generate intelligence</h1>
        <p className="mt-4 text-muted-foreground">
          AdVista AI does not show charts, KPIs, recommendations, or insights until a real Meta Ads report is parsed and normalized.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            ["Excel / CSV", FileSpreadsheet],
            ["PDF reports", FileText],
            ["DOCX reports", FileText],
            ["Dashboard screenshots", ImageIcon],
            ["Google Sheets URL", LinkIcon]
          ].map(([label, Icon]) => (
            <Card key={String(label)}>
              <CardContent className="flex items-center gap-3 p-4">
                <Icon className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{String(label)}</span>
              </CardContent>
            </Card>
          ))}
        </div>
        <Button asChild className="mt-8">
          <Link href="/upload"><UploadCloud className="h-4 w-4" />Open upload workspace</Link>
        </Button>
      </div>
      <UploadZone />
    </div>
  );
}
