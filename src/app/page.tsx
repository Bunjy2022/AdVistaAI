import Link from "next/link";
import { ArrowRight, BarChart3, Brain, Building2, FileUp, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UploadZone } from "@/components/upload/upload-zone";
import { DashboardPreview } from "@/components/landing/dashboard-preview";

const features = [
  { icon: FileUp, title: "Universal report intake", text: "Excel, CSV, Google Sheets, PDF, DOCX, and screenshots enter one clean pipeline." },
  { icon: Brain, title: "AI insight styles", text: "CEOs get plain meaning, marketers get actions, and analysts get patterns worth testing." },
  { icon: BarChart3, title: "Auto chart selection", text: "The system chooses bars, funnels, lines, bubbles, and heatmaps based on the data shape." },
  { icon: ShieldCheck, title: "Education-ready structure", text: "Built around admissions campaigns, parent audiences, student journeys, and agency reporting." }
];

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <section
        className="relative overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(8,13,20,.92), rgba(8,13,20,.62)), url(https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=80)",
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      >
        <div className="mx-auto grid min-h-[720px] max-w-7xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:px-8">
          <div className="text-white">
            <Badge className="border-white/20 bg-white/10 text-white">For colleges, schools, universities, and education agencies</Badge>
            <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-tight tracking-tight sm:text-6xl">
              AdVista AI
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/78">
              Transform uploaded Meta Ads exports, reports, and dashboard screenshots into visual stories that explain admissions performance to every stakeholder in the room.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="default">
                <Link href="/dashboard">Open dashboard <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/upload">Upload report</Link>
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            <UploadZone compact />
            <DashboardPreview />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-lg border bg-card p-5">
              <feature.icon className="h-5 w-5 text-primary" />
              <h2 className="mt-4 text-base font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y bg-muted/40">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <Sparkles className="h-6 w-6 text-primary" />
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">Not a spreadsheet viewer. A business intelligence narrative layer.</h2>
            <p className="mt-4 text-muted-foreground">
              AdVista keeps campaign, ad set, and ad relationships intact, then explains what changed, why it matters, and what to do next.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {["Simple Mode", "Moderate Mode", "Extreme Mode"].map((mode, index) => (
              <div key={mode} className="rounded-lg border bg-background p-5">
                <div className="text-sm text-muted-foreground">0{index + 1}</div>
                <h3 className="mt-8 font-semibold">{mode}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {index === 0 && "Boardroom-ready KPI cards and plain-English insight summaries."}
                  {index === 1 && "Funnel, CTR/CPC, audience, and trend analysis for marketers."}
                  {index === 2 && "Scatter plots, heatmaps, correlations, and advanced comparisons."}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Building2 className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-semibold tracking-tight">Pricing</h2>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {["Starter", "Growth", "Agency"].map((plan) => (
            <div key={plan} className="rounded-lg border bg-card p-6">
              <h3 className="font-semibold">{plan}</h3>
              <p className="mt-2 text-sm text-muted-foreground">Placeholder tier for launch packaging.</p>
              <div className="mt-8 text-3xl font-semibold">Custom</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
