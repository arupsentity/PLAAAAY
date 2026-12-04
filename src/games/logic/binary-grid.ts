import { range, shuffle } from '../kit/rng';

/** 6x6 grid of -1 (empty), 0 or 1. */
export const SIZE = 6;
const HALF = SIZE / 2;

const rowOf = (g: number[], r: number) => g.slice(r * SIZE, r * SIZE + SIZE);
const colOf = (g: number[], c: number) => Array.from({ length: SIZE }, (_, r) => g[r * SIZE + c]);
const lineKey = (l: number[]) => l.join('');

/** Local validity of the cell at i after placing its value (used by the generator/solver). */
function okAt(g: number[], i: number): boolean {
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  for (const [line, pos, isRow] of [
    [rowOf(g, r), c, true],
    [colOf(g, c), r, false],
  ] as [number[], number, boolean][]) {
    const v = line[pos];
    // no three in a row
    for (let s = Math.max(0, pos - 2); s <= Math.min(SIZE - 3, pos); s++) if (line[s] === v && line[s + 1] === v && line[s + 2] === v) return false;
    // at most three of each
    if (line.filter((x) => x === v).length > HALF) return false;
    // unique when complete
    if (line.every((x) => x >= 0)) {
      const key = lineKey(line);
      for (let k = 0; k < SIZE; k++) {
        if (k === (isRow ? r : c)) continue;
        const other = isRow ? rowOf(g, k) : colOf(g, k);
        if (other.every((x) => x >= 0) && lineKey(other) === key) return false;
      }
    }
  }
  return true;
}

export function countSolutions(grid: number[], limit = 2): number {
  const g = grid.slice();
  let count = 0;
  const rec = (i: number): boolean => {
    while (i < g.length && g[i] >= 0) i++;
    if (i === g.length) {
      count++;
      return count >= limit;
    }
    for (const v of [0, 1]) {
      g[i] = v;
      if (okAt(g, i) && rec(i + 1)) return true;
    }
    g[i] = -1;
    return false;
  };
  // validate givens first
  for (let i = 0; i < g.length; i++) if (g[i] >= 0 && !okAt(g, i)) return 0;
  rec(0);
  return count;
}

export function fullGrid(): number[] {
  for (;;) {
    const g = Array(SIZE * SIZE).fill(-1);
    const rec = (i: number): boolean => {
      if (i === g.length) return true;
      for (const v of shuffle([0, 1])) {
        g[i] = v;
        if (okAt(g, i) && rec(i + 1)) return true;
      }
      g[i] = -1;
      return false;
    };
    if (rec(0)) return g;
  }
}

export function generate(minGivens = 12): { puzzle: number[]; solution: number[] } {
  const solution = fullGrid();
  const puzzle = solution.slice();
  let givens = puzzle.length;
  for (const i of shuffle(range(puzzle.length))) {
    if (givens <= minGivens) break;
    const keep = puzzle[i];
    puzzle[i] = -1;
    if (countSolutions(puzzle, 2) !== 1) puzzle[i] = keep;
    else givens--;
  }
  return { puzzle, solution };
}

/** Cells involved in any rule break (triples, too many of one digit, duplicate complete lines). */
export function conflicts(g: number[]): Set<number> {
  const bad = new Set<number>();
  const lines: number[][] = [];
  for (let k = 0; k < SIZE; k++) {
    lines.push(range(SIZE).map((c) => k * SIZE + c));
    lines.push(range(SIZE).map((r) => r * SIZE + k));
  }
  for (const idx of lines) {
    const vals = idx.map((i) => g[i]);
    for (let s = 0; s + 2 < SIZE; s++) {
      const v = vals[s];
      if (v >= 0 && vals[s + 1] === v && vals[s + 2] === v) [idx[s], idx[s + 1], idx[s + 2]].forEach((i) => bad.add(i));
    }
    for (const v of [0, 1]) if (vals.filter((x) => x === v).length > HALF) idx.forEach((i) => g[i] === v && bad.add(i));
  }
  // duplicate complete rows / columns
  for (const isRow of [true, false]) {
    const seen = new Map<string, number>();
    for (let k = 0; k < SIZE; k++) {
      const line = isRow ? rowOf(g, k) : colOf(g, k);
      if (!line.every((x) => x >= 0)) continue;
      const key = lineKey(line);
      const prev = seen.get(key);
      if (prev !== undefined) {
        for (const kk of [prev, k]) for (let j = 0; j < SIZE; j++) bad.add(isRow ? kk * SIZE + j : j * SIZE + kk);
      } else seen.set(key, k);
    }
  }
  return bad;
}

export function isSolved(g: number[]): boolean {
  return g.every((v) => v >= 0) && conflicts(g).size === 0;
}
