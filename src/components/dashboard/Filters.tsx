"use client";

export type SortKey = "score" | "aqi" | "green";

type FiltersProps = {
  query: string;
  onQueryChange: (value: string) => void;
  sortKey: SortKey;
  onSortKeyChange: (value: SortKey) => void;
};

function SortPill(props: {
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className={[
        "h-9 rounded-full px-4 text-xs font-semibold transition",
        "border",
        props.active
          ? "border-amber-300/30 bg-amber-400/10 text-amber-200 shadow-[0_0_0_1px_rgba(245,158,11,0.12)]"
          : "border-white/10 bg-black/30 text-white/70 hover:bg-black/40 hover:text-white",
      ].join(" ")}
    >
      {props.label}
    </button>
  );
}

export function Filters(props: FiltersProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl md:flex-row md:items-center md:justify-between">
      <div className="flex-1">
        <label className="sr-only" htmlFor="search-city">
          Search city
        </label>
        <input
          id="search-city"
          value={props.query}
          onChange={(e) => props.onQueryChange(e.target.value)}
          placeholder="Search city…"
          className="h-11 w-full rounded-2xl border border-white/10 bg-black/35 px-4 text-sm text-white placeholder:text-white/40 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)] outline-none ring-0 transition focus:border-white/20 focus:bg-black/45"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="text-xs font-semibold text-white/60">Sort by</div>
        <SortPill
          label="Overall Score"
          active={props.sortKey === "score"}
          onClick={() => props.onSortKeyChange("score")}
        />
        <SortPill
          label="Air Quality"
          active={props.sortKey === "aqi"}
          onClick={() => props.onSortKeyChange("aqi")}
        />
        <SortPill
          label="Green Cover"
          active={props.sortKey === "green"}
          onClick={() => props.onSortKeyChange("green")}
        />
      </div>
    </div>
  );
}
