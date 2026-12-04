/** Tube Sort logic: tubes are arrays of colour indices, bottom first. */
export const CAP = 4;
export type Tubes = number[][];

export function topRun(t: number[]): number {
  if (!t.length) return 0;
  const c = t[t.length - 1];
  let n = 0;
  for (let i = t.length - 1; i >= 0 && t[i] === c; i--) n++;
  return n;
}

/** Number of layers that would move from a to b (0 = illegal). */
export function pourAmount(tubes: Tubes, a: number, b: number): number {
  if (a === b) return 0;
  const src = tubes[a];
  const dst = tubes[b];
  if (!src.length || dst.length >= CAP) return 0;
  const c = src[src.length - 1];
  if (dst.length && dst[dst.length - 1] !== c) return 0;
  return Math.min(topRun(src), CAP - dst.length);
}

export function pour(tubes: Tubes, a: number, b: number): Tubes {
  const n = pourAmount(tubes, a, b);
  if (!n) return tubes;
  const next = tubes.map((t) => t.slice());
  for (let i = 0; i < n; i++) next[b].push(next[a].pop()!);
  return next;
}

export function isSolved(tubes: Tubes): boolean {
  return tubes.every((t) => t.length === 0 || (t.length === CAP && t.every((c) => c === t[0])));
}

const key = (tubes: Tubes): string =>
  tubes
    .map((t) => t.join(''))
    .sort()
    .join('|');

/** BFS solver. Returns minimum number of pours, or -1 if unsolvable / too large. */
export function solve(start: Tubes, maxNodes = 300000): number {
  if (isSolved(start)) return 0;
  const seen = new Set<string>([key(start)]);
  let frontier: Tubes[] = [start];
  let depth = 0;
  while (frontier.length) {
    depth++;
    const next: Tubes[] = [];
    for (const s of frontier) {
      for (let a = 0; a < s.length; a++) {
        if (!s[a].length) continue;
        // skip moving a completed tube
        if (s[a].length === CAP && topRun(s[a]) === CAP) continue;
        let triedEmpty = false;
        for (let b = 0; b < s.length; b++) {
          if (!pourAmount(s, a, b)) continue;
          if (!s[b].length) {
            // moving a whole single-colour tube to an empty one is pointless; empties are interchangeable
            if (topRun(s[a]) === s[a].length || triedEmpty) continue;
            triedEmpty = true;
          }
          const n = pour(s, a, b);
          if (isSolved(n)) return depth;
          const k = key(n);
          if (seen.has(k)) continue;
          seen.add(k);
          if (seen.size > maxNodes) return -1;
          next.push(n);
        }
      }
    }
    frontier = next;
  }
  return -1;
}

/** Random puzzle with `colours` full tubes plus `empty` empty tubes, verified solvable. */
export function generate(colours = 5, empty = 2): { tubes: Tubes; optimal: number } {
  for (;;) {
    const balls: number[] = [];
    for (let c = 0; c < colours; c++) for (let i = 0; i < CAP; i++) balls.push(c);
    for (let i = balls.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [balls[i], balls[j]] = [balls[j], balls[i]];
    }
    const tubes: Tubes = [];
    for (let t = 0; t < colours; t++) tubes.push(balls.slice(t * CAP, t * CAP + CAP));
    for (let e = 0; e < empty; e++) tubes.push([]);
    // reject boards that start too sorted: no tube with 3+ of one colour on top and no finished tube
    if (tubes.some((t) => t.length && topRun(t) >= 3)) continue;
    const optimal = solve(tubes);
    if (optimal >= 8) return { tubes, optimal };
  }
}
