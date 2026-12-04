import { rand, shuffle } from '../kit/rng';

export interface Pt {
  x: number; // 0..1
  y: number; // 0..1
}

/** n points in the unit square, kept at least `minDist` apart where possible. */
export function scatter(n: number, minDist: number, margin = 0.08): Pt[] {
  const pts: Pt[] = [];
  let d = minDist;
  let tries = 0;
  while (pts.length < n) {
    const p = { x: rand(margin, 1 - margin), y: rand(margin, 1 - margin) };
    if (pts.every((q) => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 >= d * d)) pts.push(p);
    if (++tries > 400) {
      d *= 0.9;
      tries = 0;
    }
  }
  return pts;
}

/** Four distinct ascending answer options containing `answer`, all >= 1. */
export function countOptions(answer: number): number[] {
  const deltas = shuffle([-3, -2, -1, 1, 2, 3])
    .map((d) => ({ d, k: Math.abs(d) + Math.random() * 1.6 }))
    .sort((a, b) => a.k - b.k)
    .map((o) => o.d);
  const opts = new Set<number>([answer]);
  for (const d of deltas) {
    if (opts.size >= 4) break;
    if (answer + d >= 1) opts.add(answer + d);
  }
  let extra = answer + 4;
  while (opts.size < 4) opts.add(extra++);
  return [...opts].sort((a, b) => a - b);
}
