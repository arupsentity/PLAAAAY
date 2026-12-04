export const TOTAL = 25;
export const PENALTY_MS = 400;
/** Arena aspect ratio (width / height). */
export const ASPECT = 4 / 3;

export interface Target {
  /** Centre, in % of arena width / height. */
  x: number;
  y: number;
  /** Diameter in % of arena width. */
  d: number;
}

/** Target diameter (% of arena width) shrinks from 13% to 8% across the run. */
export function targetSize(hits: number): number {
  return 13 - (Math.min(hits, TOTAL - 1) / (TOTAL - 1)) * 5;
}

/** A target fully inside the arena and not too close to the previous one. */
export function nextTarget(prev: Target | null, d: number, rnd: () => number = Math.random): Target {
  const rx = d / 2 + 1;
  const ry = (d * ASPECT) / 2 + 1;
  let best: Target = { x: 50, y: 50, d };
  let bestDist = -1;
  for (let i = 0; i < 40; i++) {
    const x = rx + rnd() * (100 - 2 * rx);
    const y = ry + rnd() * (100 - 2 * ry);
    // Distance measured in % of arena width.
    const dist = prev ? Math.hypot(x - prev.x, (y - prev.y) / ASPECT) : 100;
    if (dist > 24) return { x, y, d };
    if (dist > bestDist) {
      bestDist = dist;
      best = { x, y, d };
    }
  }
  return best;
}
