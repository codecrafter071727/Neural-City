import aqiDataset from "@/app/data/aqi.json";
import greenCoverDataset from "@/app/data/greencover.json";
import {
  calculateClimateResilienceScore,
  invertNormalized,
  normalizeMinMax,
  roundTo,
} from "@/lib/scoreCalculator";

type AqiDataset = {
  records?: Array<{
    city?: string;
    state?: string;
    pollutant_id?: string;
    avg_value?: string | number;
  }>;
};

export type GreenCoverRecord = {
  city: string;
  state?: string;
  forest_cover_percent: number;
};

export type CityResilienceRow = {
  rank: number;
  cityKey: string;
  city: string;
  state?: string;
  aqi: number;
  greenCoverPercent: number;
  resilienceScore: number;
  status: "Excellent" | "Good" | "Moderate" | "Vulnerable";
};

export type CityAverages = {
  avgAqi: number;
  avgGreen: number;
  avgScore: number;
};

export type ClimateResilienceSummary = {
  bestCity: CityResilienceRow;
  highestGreenCoverCity: CityResilienceRow;
  averageAqi: number;
  nationalAverageScore: number;
  totalCities: number;
};

export function computeAverages(rows: CityResilienceRow[]): CityAverages {
  const count = rows.length || 1;
  return {
    avgAqi: rows.reduce((acc, r) => acc + r.aqi, 0) / count,
    avgGreen: rows.reduce((acc, r) => acc + r.greenCoverPercent, 0) / count,
    avgScore: rows.reduce((acc, r) => acc + r.resilienceScore, 0) / count,
  };
}

export function normalizeCityKey(input: unknown): string {
  if (typeof input !== "string") return "";

  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z\s.-]/g, "")
    .replace(/\./g, "")
    .replace(/-/g, " ")
    .replace(/\s+/g, "")
    .trim();
}

export function getCityByKey(
  rows: CityResilienceRow[],
  cityKey: string,
): CityResilienceRow | undefined {
  const target = normalizeCityKey(cityKey);
  if (!target) return undefined;
  return rows.find((r) => normalizeCityKey(r.cityKey) === target);
}

function canonicalizeCityName(input: string): string {
  const trimmed = input.trim();
  const normalizedSpace = trimmed.replace(/\s+/g, " ");
  const stripped = normalizedSpace.replace(/[^a-zA-Z\s.-]/g, "");
  const base = stripped
    .replace(/\./g, "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const lowered = base.toLowerCase();

  const aliases: Record<string, string> = {
    bangalore: "bengaluru",
    bengaluru: "bengaluru",
    bombay: "mumbai",
    mumbai: "mumbai",
    calcutta: "kolkata",
    kolkata: "kolkata",
    madras: "chennai",
    chennai: "chennai",
    trivandrum: "thiruvananthapuram",
  };

  return (aliases[lowered] ?? lowered).replace(/\s+/g, "");
}

function titleCaseCity(input: string): string {
  const cleaned = input
    .trim()
    .replace(/\s+/g, " ")
    .replace(/-/g, " ");

  return cleaned
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function statusFromScore(score: number): CityResilienceRow["status"] {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 50) return "Moderate";
  return "Vulnerable";
}

type AqiAgg = {
  displayCity: string;
  state?: string;
  value: number;
};

function aggregateCityAqi(input: AqiDataset): Map<string, AqiAgg> {
  const records = Array.isArray(input.records) ? input.records : [];

  const preferredPollutants = ["PM2.5", "PM10", "OZONE", "NO2", "SO2", "CO"];
  const byCity = new Map<
    string,
    Map<string, { sum: number; count: number; displayCity: string; state?: string }>
  >();

  for (const r of records) {
    const cityRaw = typeof r.city === "string" ? r.city : "";
    const pollutant = typeof r.pollutant_id === "string" ? r.pollutant_id : "";
    const value = toNumber(r.avg_value);

    if (!cityRaw || !pollutant || value == null) continue;

    const key = canonicalizeCityName(cityRaw);
    if (!key) continue;

    const cityBucket =
      byCity.get(key) ??
      (() => {
        const next = new Map<
          string,
          { sum: number; count: number; displayCity: string; state?: string }
        >();
        byCity.set(key, next);
        return next;
      })();

    const pBucket =
      cityBucket.get(pollutant) ?? {
        sum: 0,
        count: 0,
        displayCity: titleCaseCity(cityRaw),
        state: typeof r.state === "string" ? r.state : undefined,
      };

    pBucket.sum += value;
    pBucket.count += 1;
    cityBucket.set(pollutant, pBucket);
  }

  const out = new Map<string, AqiAgg>();
  for (const [cityKey, pollutants] of byCity.entries()) {
    let chosen:
      | { sum: number; count: number; displayCity: string; state?: string }
      | undefined;

    for (const p of preferredPollutants) {
      const candidate = pollutants.get(p);
      if (candidate?.count) {
        chosen = candidate;
        break;
      }
    }

    if (!chosen) {
      for (const candidate of pollutants.values()) {
        if (!candidate.count) continue;
        chosen = candidate;
        break;
      }
    }

    if (!chosen || !chosen.count) continue;
    out.set(cityKey, {
      displayCity: chosen.displayCity,
      state: chosen.state,
      value: chosen.sum / chosen.count,
    });
  }

  return out;
}

export function buildClimateResilienceDataset(): {
  rows: CityResilienceRow[];
  summary: ClimateResilienceSummary;
} {
  const aqiAgg = aggregateCityAqi(aqiDataset as unknown as AqiDataset);

  const greenCoverRecords = Array.isArray(greenCoverDataset)
    ? (greenCoverDataset as GreenCoverRecord[])
    : [];

  const greenByCity = new Map<
    string,
    { city: string; state?: string; greenCoverPercent: number }
  >();
  for (const row of greenCoverRecords) {
    const city = typeof row.city === "string" ? row.city : "";
    const green = toNumber((row as GreenCoverRecord).forest_cover_percent);
    if (!city || green == null) continue;

    const key = canonicalizeCityName(city);
    if (!key) continue;

    const existing = greenByCity.get(key);
    if (!existing || green > existing.greenCoverPercent) {
      greenByCity.set(key, {
        city: titleCaseCity(city),
        state: typeof row.state === "string" ? row.state : undefined,
        greenCoverPercent: green,
      });
    }
  }

  const merged = Array.from(greenByCity.entries())
    .map(([cityKey, green]) => {
      const aqi = aqiAgg.get(cityKey);
      if (!aqi) return null;
      return {
        cityKey,
        city: green.city || aqi.displayCity,
        state: green.state ?? aqi.state,
        aqi: aqi.value,
        greenCoverPercent: green.greenCoverPercent,
      };
    })
    .filter((v): v is NonNullable<typeof v> => v != null);

  const aqiValues = merged.map((m) => m.aqi);
  const greenValues = merged.map((m) => m.greenCoverPercent);

  const aqiNorm = normalizeMinMax(aqiValues).normalized;
  const greenNorm = normalizeMinMax(greenValues).normalized;

  const withScores = merged.map((m, idx) => {
    const normalizedGreenCover0to100 = greenNorm[idx] ?? 0;
    const normalizedAqiScore0to100 = invertNormalized(aqiNorm[idx] ?? 0);
    const score = calculateClimateResilienceScore({
      normalizedGreenCover0to100,
      normalizedAqiScore0to100,
    });

    return {
      cityKey: normalizeCityKey(m.city),
      city: m.city,
      state: m.state,
      aqi: roundTo(m.aqi, 1),
      greenCoverPercent: roundTo(m.greenCoverPercent, 2),
      resilienceScore: roundTo(score, 1),
    };
  });

  const sorted = [...withScores].sort(
    (a, b) => b.resilienceScore - a.resilienceScore,
  );

  const rows: CityResilienceRow[] = sorted.map((r, index) => ({
    rank: index + 1,
    cityKey: normalizeCityKey(r.city) || normalizeCityKey(r.cityKey),
    city: r.city,
    state: r.state,
    aqi: r.aqi,
    greenCoverPercent: r.greenCoverPercent,
    resilienceScore: r.resilienceScore,
    status: statusFromScore(r.resilienceScore),
  }));

  const totalCities = rows.length;
  const bestCity = rows[0] ?? {
    rank: 0,
    cityKey: "",
    city: "—",
    aqi: 0,
    greenCoverPercent: 0,
    resilienceScore: 0,
    status: "Vulnerable",
  };

  let highestGreenCoverCity = bestCity;
  for (const r of rows) {
    if (r.greenCoverPercent > highestGreenCoverCity.greenCoverPercent) {
      highestGreenCoverCity = r;
    }
  }

  const averageAqi =
    totalCities === 0
      ? 0
      : rows.reduce((acc, r) => acc + r.aqi, 0) / totalCities;

  const nationalAverageScore =
    totalCities === 0
      ? 0
      : rows.reduce((acc, r) => acc + r.resilienceScore, 0) / totalCities;

  return {
    rows,
    summary: {
      bestCity,
      highestGreenCoverCity,
      averageAqi: roundTo(averageAqi, 1),
      nationalAverageScore: roundTo(nationalAverageScore, 1),
      totalCities,
    },
  };
}
