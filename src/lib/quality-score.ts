export type QualityBand = "excellent" | "good" | "fair" | "poor";

export function scoreQuality(safe: boolean, band: QualityBand): number {
  if (!safe) return 1;

  switch (band) {
    case "excellent":
      return 5;
    case "good":
      return 4;
    case "fair":
      return 3;
    case "poor":
      return 2;
  }
}