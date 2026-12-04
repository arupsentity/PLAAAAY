import { sample } from '../kit/rng';

export const SIZE = 9;
export const MINES = 10;

export function around(i: number, n = SIZE): number[] {
  const r = Math.floor(i / n);
  const c = i % n;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
    }
  return out;
}

/** Place mines avoiding the first cell and its neighbours, so the first reveal is a zero that opens an area. */
export function layMines(first: number, n = SIZE, mines = MINES): { mines: boolean[]; counts: number[] } {
  const banned = new Set([first, ...around(first, n)]);
  const pool = Array.from({ length: n * n }, (_, i) => i).filter((i) => !banned.has(i));
  const chosen = new Set(sample(pool, mines));
  const m = Array.from({ length: n * n }, (_, i) => chosen.has(i));
  const counts = m.map((_, i) => around(i, n).filter((j) => m[j]).length);
  return { mines: m, counts };
}

/** Reveal cell i (flood-filling zeros). Returns the new revealed array. Flagged cells are not auto-revealed. */
export function reveal(revealed: boolean[], flags: boolean[], counts: number[], mines: boolean[], i: number, n = SIZE): boolean[] {
  const out = revealed.slice();
  const stack = [i];
  while (stack.length) {
    const j = stack.pop() as number;
    if (out[j] || (flags[j] && j !== i)) continue;
    out[j] = true;
    if (!mines[j] && counts[j] === 0) for (const k of around(j, n)) if (!out[k]) stack.push(k);
  }
  return out;
}

export function allSafeRevealed(revealed: boolean[], mines: boolean[]): boolean {
  return revealed.every((r, i) => r || mines[i]);
}
