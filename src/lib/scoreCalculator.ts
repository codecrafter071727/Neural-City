export type NormalizationResult = {
  normalized: number[];
  min: number;
  max: number;
};

export function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeMinMax(values: number[]): NormalizationResult {
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;

  if (!finite.length) {
    return { normalized: values.map(() => 0), min: 0, max: 0 };
  }

  if (max === min) {
    return { normalized: values.map(() => 50), min, max };
  }

  return {
    normalized: values.map((v) => ((v - min) / (max - min)) * 100),
    min,
    max,
  };
}

export function invertNormalized(value0to100: number): number {
  return 100 - clamp(value0to100, 0, 100);
}

export function calculateClimateResilienceScore(input: {
  normalizedGreenCover0to100: number;
  normalizedAqiScore0to100: number;
}): number {
  return (
    input.normalizedGreenCover0to100 * 0.6 +
    input.normalizedAqiScore0to100 * 0.4
  );
}

