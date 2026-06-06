import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { buildClimateResilienceDataset } from "@/lib/processData";

export default function Home() {
  const { rows, summary } = buildClimateResilienceDataset();

  return (
    <DashboardClient rows={rows} summary={summary} />
  );
}
