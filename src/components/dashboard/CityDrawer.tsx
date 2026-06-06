"use client";

import { useEffect, useMemo } from "react";
import type { CityAverages, CityResilienceRow } from "@/lib/processData";

type CityDrawerProps = {
  open: boolean;
  city: CityResilienceRow | null;
  averages: CityAverages;
  onClose: () => void;
};

function formatDelta(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded}`;
}

function buildInsights(city: CityResilienceRow, averages: CityAverages): string[] {
  const scoreDelta = city.resilienceScore - averages.avgScore;
  const aqiDelta = city.aqi - averages.avgAqi;
  const greenDelta = city.greenCoverPercent - averages.avgGreen;

  const scorePhrase =
    scoreDelta >= 6
      ? "well above the national baseline"
      : scoreDelta >= 2
        ? "above the national baseline"
        : scoreDelta <= -6
          ? "well below the national baseline"
          : scoreDelta <= -2
            ? "below the national baseline"
            : "near the national baseline";

  const airPhrase =
    aqiDelta <= -8
      ? "materially cleaner air"
      : aqiDelta <= -3
        ? "cleaner air"
        : aqiDelta >= 8
          ? "materially poorer air quality"
          : aqiDelta >= 3
            ? "poorer air quality"
            : "typical air quality";

  const greenPhrase =
    greenDelta >= 3
      ? "strong green cover"
      : greenDelta <= -3
        ? "limited green cover"
        : "balanced green cover";

  const line1 = `${city.city} ranks ${scorePhrase} with a resilience score of ${city.resilienceScore}/100.`;
  const line2 = `Compared to the average, it has ${greenPhrase} (${formatDelta(
    greenDelta,
  )} pts) and ${airPhrase} (AQI ${formatDelta(aqiDelta)}).`;
  const line3 =
    city.status === "Excellent" || city.status === "Good"
      ? "Maintain gains by protecting tree canopy and targeting local pollution hotspots."
      : "Prioritize green infrastructure and emissions controls to lift long-term resilience.";

  return [line1, line2, line3];
}

function InsightCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="text-xs font-semibold text-white/80">{title}</div>
      <div className="mt-1 text-xs leading-5 text-white/60">{body}</div>
    </div>
  );
}

export function CityDrawer(props: CityDrawerProps) {
  useEffect(() => {
    if (!props.open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [props.open]);

  const insights = useMemo(() => {
    if (!props.city) return [];
    return buildInsights(props.city, props.averages);
  }, [props.city, props.averages]);

  if (!props.open || !props.city) return null;

  const city = props.city;

  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="Close city details"
        className="absolute inset-0 bg-black/60"
        onClick={props.onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        className="absolute right-0 top-0 h-full w-full max-w-[520px] border-l border-white/10 bg-black/75 shadow-[0_40px_140px_rgba(0,0,0,0.75)] backdrop-blur-xl"
      >
        <div className="relative flex h-full flex-col">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" />
          <div className="flex items-start justify-between gap-3 border-b border-white/10 px-6 py-5">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold tracking-wide text-white/50">
                City Detail
              </div>
              <div className="mt-1 truncate text-2xl font-semibold tracking-tight text-white">
                {city.city}
              </div>
              <div className="mt-1 text-xs text-white/55">
                Rank #{city.rank} • Status {city.status}
              </div>
            </div>
            <button
              type="button"
              onClick={props.onClose}
              className="h-9 rounded-full border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-white/80 transition hover:bg-white/[0.07]"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-[11px] font-semibold text-white/60">
                  Resilience Score
                </div>
                <div className="mt-2 text-3xl font-semibold tabular-nums text-amber-300">
                  {city.resilienceScore}
                </div>
                <div className="mt-1 text-xs text-white/50">/100</div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-[11px] font-semibold text-white/60">
                  Air Quality (AQI)
                </div>
                <div className="mt-2 text-3xl font-semibold tabular-nums text-white">
                  {city.aqi}
                </div>
                <div className="mt-1 text-xs text-white/50">
                  Avg {Math.round(props.averages.avgAqi * 10) / 10}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-[11px] font-semibold text-white/60">
                  Green Cover
                </div>
                <div className="mt-2 text-3xl font-semibold tabular-nums text-white">
                  {city.greenCoverPercent}%
                </div>
                <div className="mt-1 text-xs text-white/50">
                  Avg {Math.round(props.averages.avgGreen * 100) / 100}%
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-[11px] font-semibold text-white/60">
                  National Baseline
                </div>
                <div className="mt-2 text-3xl font-semibold tabular-nums text-white">
                  {Math.round(props.averages.avgScore * 10) / 10}
                </div>
                <div className="mt-1 text-xs text-white/50">Avg score</div>
              </div>
            </div>

            <div className="mt-5">
              <div className="text-sm font-semibold text-white">Insights</div>
              <div className="mt-3 space-y-3">
                <InsightCard title="Summary" body={insights[0] ?? ""} />
                <InsightCard title="Drivers" body={insights[1] ?? ""} />
                <InsightCard title="Recommendation" body={insights[2] ?? ""} />
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

