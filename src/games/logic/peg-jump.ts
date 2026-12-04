import { randInt } from '../kit/rng';

/** Triangular board with 5 rows: hole (r, c) with 0 <= c <= r. Index = r(r+1)/2 + c. */
export const ROWS = 5;
export const HOLES = 15;
export const idx = (r: number, c: number): number => (r * (r + 1)) / 2 + c;
export function rc(i: number): [number, number] {
  let r = 0;
  while (idx(r + 1, 0) <= i) r++;
  return [r, i - idx(r, 0)];
}
const valid = (r: number, c: number) => r >= 0 && r < ROWS && c >= 0 && c <= r;

export type Jump = { from: number; over: number; to: number };

const DIRS: [number, number][] = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [-1, -1],
];

export const ALL_JUMPS: Jump[] = (() => {
  const out: Jump[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c <= r; c++)
      for (const [dr, dc] of DIRS) {
        if (valid(r + 2 * dr, c + 2 * dc)) out.push({ from: idx(r, c), over: idx(r + dr, c + dc), to: idx(r + 2 * dr, c + 2 * dc) });
      }
  return out;
})();

export function legalJumps(pegs: boolean[]): Jump[] {
  return ALL_JUMPS.filter((j) => pegs[j.from] && pegs[j.over] && !pegs[j.to]);
}

export function applyJump(pegs: boolean[], j: Jump): boolean[] {
  const out = pegs.slice();
  out[j.from] = false;
  out[j.over] = false;
  out[j.to] = true;
  return out;
}

export function start(): boolean[] {
  const empty = randInt(0, HOLES - 1);
  return Array.from({ length: HOLES }, (_, i) => i !== empty);
}

/** Fewest pegs reachable from this position (exhaustive, memoised). */
export function bestPossible(pegs: boolean[]): number {
  const memo = new Map<number, number>();
  const key = (p: boolean[]) => p.reduce((k, v, i) => (v ? k | (1 << i) : k), 0);
  const rec = (p: boolean[]): number => {
    const k = key(p);
    const hit = memo.get(k);
    if (hit !== undefined) return hit;
    const js = legalJumps(p);
    let best = p.filter(Boolean).length;
    for (const j of js) best = Math.min(best, rec(applyJump(p, j)));
    memo.set(k, best);
    return best;
  };
  return rec(pegs);
}
