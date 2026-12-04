import { chance, pick } from '../kit/rng';

export type Dir = 'up' | 'down' | 'left' | 'right';
export const SIZE = 4;

/** Slide one line towards index 0, merging equal pairs once. */
export function slideLine(line: number[]): { line: number[]; gained: number; mergedAt: number[] } {
  const vals = line.filter((v) => v !== 0);
  const out: number[] = [];
  const mergedAt: number[] = [];
  let gained = 0;
  for (let i = 0; i < vals.length; i++) {
    if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
      const v = vals[i] * 2;
      mergedAt.push(out.length);
      out.push(v);
      gained += v;
      i++;
    } else out.push(vals[i]);
  }
  while (out.length < line.length) out.push(0);
  return { line: out, gained, mergedAt };
}

/** Indices of each line, ordered from the edge tiles move towards. */
function lines(dir: Dir, n: number): number[][] {
  const out: number[][] = [];
  for (let k = 0; k < n; k++) {
    const l: number[] = [];
    for (let j = 0; j < n; j++) {
      if (dir === 'left') l.push(k * n + j);
      else if (dir === 'right') l.push(k * n + (n - 1 - j));
      else if (dir === 'up') l.push(j * n + k);
      else l.push((n - 1 - j) * n + k);
    }
    out.push(l);
  }
  return out;
}

export function move(b: number[], dir: Dir, n = SIZE): { board: number[]; gained: number; moved: boolean; merged: number[] } {
  const out = b.slice();
  let gained = 0;
  const merged: number[] = [];
  for (const idx of lines(dir, n)) {
    const res = slideLine(idx.map((i) => b[i]));
    idx.forEach((i, j) => (out[i] = res.line[j]));
    gained += res.gained;
    res.mergedAt.forEach((j) => merged.push(idx[j]));
  }
  const moved = out.some((v, i) => v !== b[i]);
  return { board: out, gained, moved, merged };
}

/** Place a 2 (90%) or 4 on a random empty cell. Returns the new board and the index used (-1 if full). */
export function spawn(b: number[]): { board: number[]; at: number } {
  const empty = b.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  if (!empty.length) return { board: b, at: -1 };
  const at = pick(empty);
  const out = b.slice();
  out[at] = chance(0.9) ? 2 : 4;
  return { board: out, at };
}

export function canMove(b: number[], n = SIZE): boolean {
  if (b.some((v) => v === 0)) return true;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const v = b[r * n + c];
      if (c + 1 < n && b[r * n + c + 1] === v) return true;
      if (r + 1 < n && b[(r + 1) * n + c] === v) return true;
    }
  return false;
}

export function newBoard(n = SIZE): number[] {
  let b: number[] = Array(n * n).fill(0);
  b = spawn(b).board;
  b = spawn(b).board;
  return b;
}
