import { randInt } from '../kit/rng';

export const SIZE = 12;
export const COLOURS = 6;
export const MAX_MOVES = 22;

/** Indices of the region connected to the top-left cell (same colour). */
export function region(b: number[], n = SIZE): Set<number> {
  const col = b[0];
  const seen = new Set<number>([0]);
  const stack = [0];
  while (stack.length) {
    const i = stack.pop() as number;
    const r = Math.floor(i / n);
    const c = i % n;
    const nb = [r > 0 ? i - n : -1, r < n - 1 ? i + n : -1, c > 0 ? i - 1 : -1, c < n - 1 ? i + 1 : -1];
    for (const j of nb) {
      if (j >= 0 && !seen.has(j) && b[j] === col) {
        seen.add(j);
        stack.push(j);
      }
    }
  }
  return seen;
}

export function flood(b: number[], colour: number, n = SIZE): number[] {
  if (b[0] === colour) return b;
  const reg = region(b, n);
  return b.map((v, i) => (reg.has(i) ? colour : v));
}

export const isDone = (b: number[]): boolean => b.every((v) => v === b[0]);

/** Greedy solver (largest resulting region, 1-step lookahead tie-break). Returns number of moves used. */
export function greedyMoves(start: number[], n = SIZE, colours = COLOURS, cap = 60): number {
  let b = start;
  let moves = 0;
  while (!isDone(b) && moves < cap) {
    let bestB = b;
    let bestScore = -1;
    for (let c = 0; c < colours; c++) {
      if (c === b[0]) continue;
      const nb = flood(b, c, n);
      let score = region(nb, n).size * 10;
      // look one step ahead
      let ahead = 0;
      for (let d = 0; d < colours; d++) if (d !== c) ahead = Math.max(ahead, region(flood(nb, d, n), n).size);
      score += ahead;
      if (isDone(nb)) score = 1e9;
      if (score > bestScore) {
        bestScore = score;
        bestB = nb;
      }
    }
    b = bestB;
    moves++;
  }
  return moves;
}

/** Random board that a greedy player can finish within `limit` moves (so it is definitely solvable). */
export function generate(limit = MAX_MOVES - 2, n = SIZE, colours = COLOURS): number[] {
  for (;;) {
    const b = Array.from({ length: n * n }, () => randInt(0, colours - 1));
    if (greedyMoves(b, n, colours) <= limit) return b;
  }
}
