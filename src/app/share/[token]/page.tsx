import { SharedDashboardLoader } from "@/components/dashboard/shared-dashboard-loader";

export default async function SharedDashboardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <SharedDashboardLoader token={token} />;
}
