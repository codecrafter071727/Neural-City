"use client";

import type { ClimateResilienceSummary } from "@/lib/processData";

type KPICardsProps = {
  summary: ClimateResilienceSummary;
};

type Accent = "cyan" | "emerald" | "amber" | "violet";

function Card(props: {
  label: string;
  value: string;
  subvalue?: string;
  accent: Accent;
}) {
  const accentMap: Record<Accent, string> = {
    cyan: "from-amber-300/14 via-white/4 to-transparent",
    emerald: "from-amber-300/14 via-white/4 to-transparent",
    amber: "from-amber-300/18 via-white/5 to-transparent",
    violet: "from-amber-300/14 via-white/4 to-transparent",
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl">
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentMap[props.accent]} `}
      />
      <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(70%_100%_at_0%_0%,rgba(255,255,255,0.07),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/30 to-transparent" />
      <div className="relative flex flex-col gap-1.5">
        <div className="text-[11px] font-semibold tracking-wide text-white/60">
          {props.label}
        </div>
        <div className="text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
          {props.value}
        </div>
        {props.subvalue ? (
          <div className="text-xs text-white/60">{props.subvalue}</div>
        ) : null}
      </div>
    </div>
  );
}

export function KPICards({ summary }: KPICardsProps) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card
        label="Best Performing City"
        value={summary.bestCity.city}
        subvalue={`${summary.bestCity.resilienceScore}/100 • ${summary.bestCity.status}`}
        accent="emerald"
      />
      <Card
        label="Average AQI (proxy)"
        value={String(summary.averageAqi)}
        subvalue={`${summary.totalCities} matched cities`}
        accent="cyan"
      />
      <Card
        label="Highest Green Cover City"
        value={summary.highestGreenCoverCity.city}
        subvalue={`${summary.highestGreenCoverCity.greenCoverPercent}% green cover`}
        accent="violet"
      />
      <Card
        label="National Avg Resilience"
        value={`${summary.nationalAverageScore}/100`}
        subvalue="Green cover 60% • Air quality 40%"
        accent="amber"
      />
    </section>
  );
}
