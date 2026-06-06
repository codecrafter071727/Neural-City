"use client";

import type { CityResilienceRow } from "@/lib/processData";

function Badge({ status }: { status: CityResilienceRow["status"] }) {
  const map: Record<
    CityResilienceRow["status"],
    { label: string; className: string }
  > = {
    Excellent: {
      label: "Excellent",
      className:
        "border-amber-300/20 bg-amber-500/10 text-amber-200",
    },
    Good: {
      label: "Good",
      className: "border-white/10 bg-white/5 text-white/80",
    },
    Moderate: {
      label: "Moderate",
      className: "border-white/10 bg-white/5 text-white/80",
    },
    Vulnerable: {
      label: "Vulnerable",
      className: "border-white/10 bg-white/5 text-white/80",
    },
  };

  const cfg = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}

export function RankingTable({
  rows,
  onSelectCity,
}: {
  rows: CityResilienceRow[];
  onSelectCity?: (row: CityResilienceRow) => void;
}) {
  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-sm text-white/70 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] backdrop-blur-xl">
        No cities match your filters.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_24px_90px_rgba(0,0,0,0.50)] backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="text-sm font-semibold text-white">City Ranking</div>
        <div className="text-xs text-white/60">
          Showing {rows.length} cities
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[860px] w-full">
          <thead>
            <tr className="text-left text-xs font-medium text-white/60">
              <th className="px-5 py-3">Rank</th>
              <th className="px-5 py-3">City</th>
              <th className="px-5 py-3">Score</th>
              <th className="px-5 py-3">AQI</th>
              <th className="px-5 py-3">Green %</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={`${row.rank}-${row.city}`}
                className="group border-t border-white/5 text-sm text-white/80 transition hover:bg-white/[0.06]"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="text-lg font-semibold tabular-nums text-amber-300">
                      #{row.rank}
                    </div>
                    <div className="hidden sm:block h-7 w-px bg-white/10" />
                    <div className="hidden sm:block text-xs text-white/45">
                      Rank
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => onSelectCity?.(row)}
                      className="w-fit text-left font-semibold text-white underline-offset-4 hover:underline"
                    >
                      {row.city}
                    </button>
                    {row.state ? (
                      <div className="text-xs text-white/50">
                        {row.state}
                      </div>
                    ) : null}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-16 text-right text-2xl font-semibold tabular-nums text-amber-300">
                      {row.resilienceScore}
                    </div>
                    <div className="flex-1">
                      <div className="h-2 rounded-full bg-black/35 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]">
                        <div
                          className="h-2 rounded-full bg-gradient-to-r from-amber-200 to-amber-500"
                          style={{
                            width: `${Math.min(100, row.resilienceScore)}%`,
                          }}
                        />
                      </div>
                      <div className="mt-1 text-[11px] text-white/45">
                        /100
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 tabular-nums text-white/80">
                  {row.aqi}
                </td>
                <td className="px-5 py-4 tabular-nums text-white/80">
                  {row.greenCoverPercent}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <Badge status={row.status} />
                    <button
                      type="button"
                      onClick={() => onSelectCity?.(row)}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-white/75 transition hover:bg-white/[0.07]"
                    >
                      View
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
