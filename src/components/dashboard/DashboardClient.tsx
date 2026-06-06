"use client";

import { useMemo, useState } from "react";
import type { CityResilienceRow, ClimateResilienceSummary } from "@/lib/processData";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { Filters, type SortKey } from "@/components/dashboard/Filters";
import { KPICards } from "@/components/dashboard/KPICards";
import { RankingTable } from "@/components/dashboard/RankingTable";
import { TopNav } from "@/components/dashboard/TopNav";
import { CityDrawer } from "@/components/dashboard/CityDrawer";
import { computeAverages } from "@/lib/processData";

type DashboardClientProps = {
  rows: CityResilienceRow[];
  summary: ClimateResilienceSummary;
};

function normalizeQuery(value: string): string {
  return value.trim().toLowerCase();
}

export function DashboardClient({ rows, summary }: DashboardClientProps) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [selectedCity, setSelectedCity] = useState<CityResilienceRow | null>(
    null,
  );

  const filteredRows = useMemo(() => {
    const q = normalizeQuery(query);
    const base = q
      ? rows.filter((r) => `${r.city} ${r.state ?? ""}`.toLowerCase().includes(q))
      : rows;

    const sorted = [...base].sort((a, b) => {
      if (sortKey === "aqi") return a.aqi - b.aqi;
      if (sortKey === "green") return b.greenCoverPercent - a.greenCoverPercent;
      return b.resilienceScore - a.resilienceScore;
    });

    return sorted.map((r, idx) => ({ ...r, rank: idx + 1 }));
  }, [rows, query, sortKey]);

  const averages = useMemo(() => computeAverages(rows), [rows]);

  return (
    <div className="min-h-full bg-[#05060a] text-white">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(72%_52%_at_50%_0%,rgba(255,255,255,0.08),rgba(0,0,0,0))]" />
        <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_80%_15%,rgba(245,158,11,0.10),rgba(0,0,0,0))]" />
        <div className="absolute inset-0 bg-[radial-gradient(45%_40%_at_15%_65%,rgba(245,158,11,0.06),rgba(0,0,0,0))]" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(245,158,11,0.05),rgba(0,0,0,0)_40%,rgba(245,158,11,0.04))]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/75 to-black" />
      </div>

      <TopNav
        productName="Neural City"
        logoSrc="/logo_black_theme.png"
        pageLabel="Climate Resilience Index"
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <DashboardHeader
          title="Climate Resilience Index"
          subtitle="Comparing Indian cities using air quality and green cover intelligence."
          totalCities={summary.totalCities}
          lastUpdatedLabel={new Date().toLocaleDateString()}
        />

        <KPICards summary={summary} />

        <Filters
          query={query}
          onQueryChange={setQuery}
          sortKey={sortKey}
          onSortKeyChange={setSortKey}
        />

        <RankingTable rows={filteredRows} onSelectCity={setSelectedCity} />
      </div>

      <CityDrawer
        open={selectedCity != null}
        city={selectedCity}
        averages={averages}
        onClose={() => setSelectedCity(null)}
      />
    </div>
  );
}
