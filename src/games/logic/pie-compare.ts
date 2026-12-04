export const MIN_DIFF = 0.02;

export interface PiePair {
  left: number; // fraction 0–1
  right: number;
  leftStart: number; // start angle in degrees
  rightStart: number;
  diff: number;
}

/** Difference between the two fractions: 22% at the start, shrinking 10% per point, never below 2%. */
export const diffFor = (score: number): number => Math.max(MIN_DIFF, 0.22 * Math.pow(0.9, score));

export function makePair(score: number, rnd: () => number = Math.random): PiePair {
  const diff = diffFor(score);
  const lo = 0.1;
  const hi = 0.9;
  const big = lo + diff + rnd() * (hi - lo - diff);
  const small = big - diff;
  const bigLeft = rnd() < 0.5;
  return {
    left: bigLeft ? big : small,
    right: bigLeft ? small : big,
    leftStart: Math.floor(rnd() * 360),
    rightStart: Math.floor(rnd() * 360),
    diff,
  };
}

/** SVG path for a pie slice of `frac` starting at `startDeg` (0 = 12 o'clock, clockwise), centre 50,50, radius r. */
export function slicePath(frac: number, startDeg: number, r = 45): string {
  const a0 = ((startDeg - 90) * Math.PI) / 180;
  const a1 = a0 + frac * 2 * Math.PI;
  const x0 = 50 + r * Math.cos(a0);
  const y0 = 50 + r * Math.sin(a0);
  const x1 = 50 + r * Math.cos(a1);
  const y1 = 50 + r * Math.sin(a1);
  const large = frac > 0.5 ? 1 : 0;
  return `M50 50 L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
}
