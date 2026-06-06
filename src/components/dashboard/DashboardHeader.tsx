"use client";

type DashboardHeaderProps = {
  title: string;
  subtitle: string;
  totalCities: number;
  lastUpdatedLabel?: string;
};

export function DashboardHeader(props: DashboardHeaderProps) {
  return (
    <header className="relative py-6 sm:py-8">
      <div className="pointer-events-none absolute inset-x-0 -top-12 h-44 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(255,255,255,0.08),rgba(0,0,0,0))]" />

      <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs font-semibold text-white/70">
            India • {props.totalCities} cities
          </span>
          {props.lastUpdatedLabel ? (
            <span className="inline-flex items-center rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs font-semibold text-white/60">
              Updated {props.lastUpdatedLabel}
            </span>
          ) : null}
          <span className="inline-flex items-center rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs font-semibold text-white/60">
            Green cover 60% • Air quality 40%
          </span>
        </div>

        <h1 className="mt-4 text-balance text-[34px] font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl">
          {props.title}
        </h1>
        <div className="mt-3 h-px w-[min(520px,92vw)] bg-gradient-to-r from-transparent via-amber-300/45 to-transparent" />
        <p className="mt-2 max-w-2xl text-pretty text-sm leading-6 text-white/65 sm:text-base">
          {props.subtitle}
        </p>

        <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row">
          <details className="group">
            <summary className="cursor-pointer list-none rounded-full border border-white/10 bg-black/40 px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-black/50">
              How to Interpret
            </summary>
            <div className="mt-3 w-[min(34rem,92vw)] rounded-2xl border border-white/10 bg-black/60 p-4 text-left text-xs text-white/70 shadow-[0_24px_80px_rgba(0,0,0,0.6)] backdrop-blur-xl">
              <div className="font-semibold text-white/85">
                Climate Resilience Score (0–100)
              </div>
              <div className="mt-1 leading-5">
                Higher is better. The score blends green cover (higher is better)
                and an inverted air-quality metric (lower AQI is better) after
                min-max normalization across matched cities.
              </div>
            </div>
          </details>

          <details className="group">
            <summary className="cursor-pointer list-none rounded-full border border-white/10 bg-black/40 px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-black/50">
              Methodology
            </summary>
            <div className="mt-3 w-[min(34rem,92vw)] rounded-2xl border border-white/10 bg-black/60 p-4 text-left text-xs text-white/70 shadow-[0_24px_80px_rgba(0,0,0,0.6)] backdrop-blur-xl">
              <div className="font-semibold text-white/85">Formula</div>
              <div className="mt-1 font-mono text-[11px] text-white/70">
                score = (Normalized Green Cover × 0.6) + (Normalized AQI Score ×
                0.4)
              </div>
              <div className="mt-3 leading-5">
                Normalization scales each metric to 0–100 across the matched
                dataset. AQI is inverted so that cleaner air yields higher
                scores. Cities are matched by cleaned names across aqi.json and
                greencover.json.
              </div>
            </div>
          </details>
        </div>

        <div className="mt-6 h-px w-full bg-white/10" />
      </div>
    </header>
  );
}
