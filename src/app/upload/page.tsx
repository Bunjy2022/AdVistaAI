import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UploadZone } from "@/components/upload/upload-zone";

export default function UploadPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Button asChild variant="ghost">
          <Link href="/"><ArrowLeft className="h-4 w-4" />Back</Link>
        </Button>
        <div className="mt-10 max-w-3xl">
          <h1 className="text-4xl font-semibold tracking-tight">Upload a marketing report</h1>
          <p className="mt-4 text-muted-foreground">
            AdVista detects the file type, parses what it can, maps inconsistent columns into the universal schema, and prepares the dashboard modes.
          </p>
        </div>
        <div className="mt-8">
          <UploadZone />
        </div>
      </div>
    </main>
  );
}
