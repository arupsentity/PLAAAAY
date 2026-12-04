import { range, shuffle } from '../kit/rng';

/** 6x6 grid, boxes are 2 rows x 3 columns. 0 = empty. */
export const SIZE = 6;
const BR = 2;
const BC = 3;

export function peers(i: number): number[] {
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  const br = Math.floor(r / BR) * BR;
  const bc = Math.floor(c / BC) * BC;
  const set = new Set<number>();
  for (let k = 0; k < SIZE; k++) {
    set.add(r * SIZE + k);
    set.add(k * SIZE + c);
  }
  for (let rr = br; rr < br + BR; rr++) for (let cc = bc; cc < bc + BC; cc++) set.add(rr * SIZE + cc);
  set.delete(i);
  return [...set];
}
const PEERS = range(SIZE * SIZE).map(peers);

export function canPlace(g: number[], i: number, v: number): boolean {
  return PEERS[i].every((p) => g[p] !== v);
}

/** Count solutions up to `limit`. */
export function countSolutions(grid: number[], limit = 2): number {
  const g = grid.slice();
  let count = 0;
  const rec = (): boolean => {
    // pick the empty cell with fewest candidates
    let best = -1;
    let bestCands: number[] = [];
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue;
      const cands: number[] = [];
      for (let v = 1; v <= SIZE; v++) if (canPlace(g, i, v)) cands.push(v);
      if (cands.length === 0) return false;
      if (best < 0 || cands.length < bestCands.length) {
        best = i;
        bestCands = cands;
        if (cands.length === 1) break;
      }
    }
    if (best < 0) {
      count++;
      return count >= limit;
    }
    for (const v of bestCands) {
      g[best] = v;
      if (rec()) return true;
    }
    g[best] = 0;
    return false;
  };
  rec();
  return count;
}

export function fullGrid(): number[] {
  const g = Array(SIZE * SIZE).fill(0);
  const rec = (i: number): boolean => {
    if (i === g.length) return true;
    for (const v of shuffle(range(SIZE).map((x) => x + 1))) {
      if (canPlace(g, i, v)) {
        g[i] = v;
        if (rec(i + 1)) return true;
      }
    }
    g[i] = 0;
    return false;
  };
  rec(0);
  return g;
}

/** Puzzle with a unique solution. `minGivens` keeps it approachable. */
export function generate(minGivens = 14): { puzzle: number[]; solution: number[] } {
  const solution = fullGrid();
  const puzzle = solution.slice();
  let givens = puzzle.length;
  for (const i of shuffle(range(puzzle.length))) {
    if (givens <= minGivens) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, 2) !== 1) puzzle[i] = keep;
    else givens--;
  }
  return { puzzle, solution };
}

/** Indices of filled cells that clash with a peer. */
export function conflicts(g: number[]): Set<number> {
  const out = new Set<number>();
  g.forEach((v, i) => {
    if (v && PEERS[i].some((p) => g[p] === v)) out.add(i);
  });
  return out;
}

export function isComplete(g: number[]): boolean {
  return g.every((v) => v > 0) && conflicts(g).size === 0;
}
