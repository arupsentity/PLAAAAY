import { pick } from '../kit/rng';

/** Board is a flat array of length n*n; 0 is the blank. Solved = 1..n*n-1 then 0. */
export function solvedBoard(n = 4): number[] {
  return Array.from({ length: n * n }, (_, i) => (i === n * n - 1 ? 0 : i + 1));
}

export function isSolved(b: number[]): boolean {
  for (let i = 0; i < b.length - 1; i++) if (b[i] !== i + 1) return false;
  return b[b.length - 1] === 0;
}

export function neighbours(i: number, n: number): number[] {
  const r = Math.floor(i / n);
  const c = i % n;
  const out: number[] = [];
  if (r > 0) out.push(i - n);
  if (r < n - 1) out.push(i + n);
  if (c > 0) out.push(i - 1);
  if (c < n - 1) out.push(i + 1);
  return out;
}

/** Scramble by random legal blank moves from the solved state (always solvable). */
export function scramble(n = 4, moves = 150): number[] {
  for (;;) {
    const b = solvedBoard(n);
    let blank = b.length - 1;
    let prev = -1;
    for (let k = 0; k < moves; k++) {
      const opts = neighbours(blank, n).filter((x) => x !== prev);
      const t = pick(opts);
      b[blank] = b[t];
      b[t] = 0;
      prev = blank;
      blank = t;
    }
    if (!isSolved(b)) return b;
  }
}

/**
 * Slide the tile at idx (and any tiles between it and the blank) towards the blank.
 * Returns the new board, or null if idx is not in the blank's row/column.
 */
export function slide(b: number[], idx: number, n = 4): number[] | null {
  const blank = b.indexOf(0);
  if (idx === blank || idx < 0 || idx >= b.length) return null;
  const br = Math.floor(blank / n);
  const bc = blank % n;
  const r = Math.floor(idx / n);
  const c = idx % n;
  let step: number;
  if (r === br) step = c > bc ? 1 : -1;
  else if (c === bc) step = r > br ? n : -n;
  else return null;
  const out = b.slice();
  let cur = blank;
  while (cur !== idx) {
    out[cur] = out[cur + step];
    cur += step;
  }
  out[idx] = 0;
  return out;
}
