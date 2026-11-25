// Official-style Listening raw score (0–40) → band. [minimum raw score, band], highest first.
export const LISTENING_BANDS: ReadonlyArray<readonly [number, number]> = [
  [39, 9],
  [37, 8.5],
  [35, 8],
  [32, 7.5],
  [30, 7],
  [26, 6.5],
  [23, 6],
  [18, 5.5],
  [16, 5],
  [13, 4.5],
  [10, 4],
  [8, 3.5],
  [6, 3],
  [4, 2.5],
  [2, 2],
  [1, 1],
];

export function bandFromScore(score: number): number {
  return LISTENING_BANDS.find(([min]) => score >= min)?.[1] ?? 0;
}
