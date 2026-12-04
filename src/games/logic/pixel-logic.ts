import { chance } from '../kit/rng';

/** Run-length clue for a line of booleans. Empty line → [0]. */
export function clueOf(line: boolean[]): number[] {
  const out: number[] = [];
  let run = 0;
  for (const v of line) {
    if (v) run++;
    else if (run) {
      out.push(run);
      run = 0;
    }
  }
  if (run) out.push(run);
  return out.length ? out : [0];
}

export function rowsOf(g: boolean[], n: number): boolean[][] {
  return Array.from({ length: n }, (_, r) => g.slice(r * n, r * n + n));
}
export function colsOf(g: boolean[], n: number): boolean[][] {
  return Array.from({ length: n }, (_, c) => Array.from({ length: n }, (_, r) => g[r * n + c]));
}

export function cluesOf(g: boolean[], n: number): { rows: number[][]; cols: number[][] } {
  return { rows: rowsOf(g, n).map(clueOf), cols: colsOf(g, n).map(clueOf) };
}

const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** True when the grid satisfies every row and column clue (any valid solution counts). */
export function satisfies(g: boolean[], n: number, rows: number[][], cols: number[][]): boolean {
  const c = cluesOf(g, n);
  return c.rows.every((r, i) => same(r, rows[i])) && c.cols.every((col, i) => same(col, cols[i]));
}

/** Random pattern where every row and column has at least one filled cell and none is completely full. */
export function generate(n: number, density = 0.56): boolean[] {
  for (;;) {
    const g = Array.from({ length: n * n }, () => chance(density));
    const lines = [...rowsOf(g, n), ...colsOf(g, n)];
    if (lines.every((l) => l.some(Boolean) && !l.every(Boolean))) return g;
  }
}

export function lineSatisfied(line: boolean[], clue: number[]): boolean {
  return same(clueOf(line), clue);
}
