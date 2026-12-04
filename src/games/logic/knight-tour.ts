export const N = 5;
const JUMPS: [number, number][] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

/** Unvisited squares a knight on `at` can jump to. visit[i] > 0 means visited. */
export function knightTargets(at: number, visit: number[], n = N): number[] {
  const r = Math.floor(at / n);
  const c = at % n;
  const out: number[] = [];
  for (const [dr, dc] of JUMPS) {
    const rr = r + dr;
    const cc = c + dc;
    if (rr >= 0 && rr < n && cc >= 0 && cc < n && !visit[rr * n + cc]) out.push(rr * n + cc);
  }
  return out;
}

/** True if a full tour exists from this position (depth-first search with Warnsdorff ordering). */
export function canComplete(at: number, visit: number[], n = N): boolean {
  const v = visit.slice();
  const total = n * n;
  const rec = (pos: number, step: number): boolean => {
    if (step === total) return true;
    const opts = knightTargets(pos, v, n).sort((a, b) => knightTargets(a, v, n).length - knightTargets(b, v, n).length);
    for (const o of opts) {
      v[o] = step + 1;
      if (rec(o, step + 1)) return true;
      v[o] = 0;
    }
    return false;
  };
  const steps = v.filter((x) => x > 0).length;
  return rec(at, steps);
}
