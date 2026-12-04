import { randInt } from '../kit/rng';

/** Pipe openings as bits: N=1, E=2, S=4, W=8. */
export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;
const DIRS = [
  { bit: N, dr: -1, dc: 0, opp: S },
  { bit: E, dr: 0, dc: 1, opp: W },
  { bit: S, dr: 1, dc: 0, opp: N },
  { bit: W, dr: 0, dc: -1, opp: E },
];

export const rotateCW = (m: number): number => ((m << 1) | (m >> 3)) & 15;

export function sourceIndex(n: number): number {
  const m = Math.floor((n - 1) / 2);
  return m * n + m;
}

/** Random spanning tree (randomised Prim) as opening masks — the solved layout. */
export function spanningTree(n: number): number[] {
  const masks = Array(n * n).fill(0);
  const inTree = Array(n * n).fill(false);
  const src = sourceIndex(n);
  inTree[src] = true;
  const frontier: [number, number][] = []; // [from, dirIndex]
  const addEdges = (i: number) => {
    const r = Math.floor(i / n);
    const c = i % n;
    DIRS.forEach((d, k) => {
      const rr = r + d.dr;
      const cc = c + d.dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n && !inTree[rr * n + cc]) frontier.push([i, k]);
    });
  };
  addEdges(src);
  while (frontier.length) {
    const fi = randInt(0, frontier.length - 1);
    const [from, k] = frontier[fi];
    frontier.splice(fi, 1);
    const d = DIRS[k];
    const to = from + d.dr * n + d.dc;
    if (inTree[to]) continue;
    inTree[to] = true;
    masks[from] |= d.bit;
    masks[to] |= d.opp;
    addEdges(to);
  }
  return masks;
}

/** Cells reachable from the source through mutually matching openings. */
export function connected(masks: number[], n: number): Set<number> {
  const src = sourceIndex(n);
  const seen = new Set<number>([src]);
  const stack = [src];
  while (stack.length) {
    const i = stack.pop() as number;
    const r = Math.floor(i / n);
    const c = i % n;
    for (const d of DIRS) {
      if (!(masks[i] & d.bit)) continue;
      const rr = r + d.dr;
      const cc = c + d.dc;
      if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
      const j = rr * n + cc;
      if (seen.has(j) || !(masks[j] & d.opp)) continue;
      seen.add(j);
      stack.push(j);
    }
  }
  return seen;
}

export function generate(n: number): number[] {
  const solved = spanningTree(n);
  for (;;) {
    const masks = solved.map((m) => {
      let x = m;
      const k = randInt(0, 3);
      for (let i = 0; i < k; i++) x = rotateCW(x);
      return x;
    });
    // Make sure the start is clearly unsolved.
    if (connected(masks, n).size < (n * n) / 2) return masks;
  }
}
