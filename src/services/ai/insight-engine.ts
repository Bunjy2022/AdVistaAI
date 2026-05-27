import type { Insight, InsightAudience, UniversalAdRecord } from "@/types/ads";

export function generateInsights(records: UniversalAdRecord[], audience: InsightAudience): Insight[] {
  if (!records.length) return [];

  const sortedByLeads = [...records].sort((a, b) => b.leads - a.leads);
  const withLeads = records.filter((record) => record.leads > 0);
  const sortedByCost = [...records].sort((a, b) => (b.costPerResult || b.spend) - (a.costPerResult || a.spend));
  const lowestCpl = [...withLeads].sort((a, b) => (a.costPerResult || a.spend / a.leads) - (b.costPerResult || b.spend / b.leads))[0];
  const highestCtr = [...records].sort((a, b) => b.ctr - a.ctr)[0];
  const fatigue = records.find((record) => record.frequency >= 3);
  const winner = sortedByLeads[0];
  const costly = sortedByCost[0];

  const insights: Insight[] = [
    {
      title: `${winner.campaignName} is the strongest lead driver`,
      summary:
        audience === "ceo"
          ? `It produced the highest lead volume in the uploaded report: ${winner.leads} leads.`
          : `It produced ${winner.leads} leads with ${winner.ctr.toFixed(2)}% CTR and ${winner.frequency.toFixed(2)} frequency.`,
      action: "Scale budget in measured steps while monitoring lead quality.",
      audience,
      severity: "win"
    },
    {
      title: `${costly.campaignName} needs conversion attention`,
      summary: `It has the weakest spend-to-result signal, with ${costly.leads} leads from the uploaded metrics.`,
      action: "Pause weak ads, test new hooks, and tighten the landing page promise.",
      audience,
      severity: "warning"
    }
  ];

  if (lowestCpl) {
    insights.push({
      title: `${lowestCpl.campaignName} has the lowest CPL`,
      summary: `Its cost per lead is ${(lowestCpl.costPerResult || lowestCpl.spend / lowestCpl.leads).toFixed(2)} based only on uploaded rows.`,
      action: "Use its audience and creative pattern as the benchmark for the next test.",
      audience,
      severity: "win"
    });
  }

  if (highestCtr?.ctr) {
    insights.push({
      title: `${highestCtr.campaignName} has the strongest click response`,
      summary: `CTR is ${highestCtr.ctr.toFixed(2)}%, which is the top engagement signal in this dataset.`,
      action: "Inspect the message and creative angle before increasing reach.",
      audience,
      severity: "info"
    });
  }

  if (fatigue) {
    insights.push({
      title: `${fatigue.campaignName} is showing frequency risk`,
      summary: `Frequency is ${fatigue.frequency.toFixed(2)}, which can lead to audience fatigue.`,
      action: "Refresh creatives and rotate audiences before CTR starts falling.",
      audience,
      severity: "warning"
    });
  }

  return insights.slice(0, audience === "ceo" ? 3 : 5);
}
