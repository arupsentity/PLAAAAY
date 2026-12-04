/** Gem Swap: board[r][c] = gem kind (0..KINDS-1) or -1 while empty. */
export const N = 8;
export const KINDS = 6;
export type Board = number[][];

const rnd = () => Math.floor(Math.random() * KINDS);

export function findMatches(b: Board): Set<number> {
  const out = new Set<number>();
  for (let r = 0; r < N; r++) {
    let run = 1;
    for (let c = 1; c <= N; c++) {
      if (c < N && b[r][c] >= 0 && b[r][c] === b[r][c - 1]) run++;
      else {
        if (run >= 3) for (let k = c - run; k < c; k++) out.add(r * N + k);
        run = 1;
      }
    }
  }
  for (let c = 0; c < N; c++) {
    let run = 1;
    for (let r = 1; r <= N; r++) {
      if (r < N && b[r][c] >= 0 && b[r][c] === b[r - 1][c]) run++;
      else {
        if (run >= 3) for (let k = r - run; k < r; k++) out.add(k * N + c);
        run = 1;
      }
    }
  }
  return out;
}

export function swapped(b: Board, a: number, z: number): Board {
  const n = b.map((row) => row.slice());
  const [ar, ac] = [Math.floor(a / N), a % N];
  const [zr, zc] = [Math.floor(z / N), z % N];
  [n[ar][ac], n[zr][zc]] = [n[zr][zc], n[ar][ac]];
  return n;
}

export const adjacent = (a: number, z: number): boolean => {
  const dr = Math.abs(Math.floor(a / N) - Math.floor(z / N));
  const dc = Math.abs((a % N) - (z % N));
  return dr + dc === 1;
};

/** Returns a swap [a, z] that creates a match, or null. */
export function findMove(b: Board): [number, number] | null {
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const a = r * N + c;
      if (c + 1 < N && findMatches(swapped(b, a, a + 1)).size) return [a, a + 1];
      if (r + 1 < N && findMatches(swapped(b, a, a + N)).size) return [a, a + N];
    }
  return null;
}

/** Board with no existing matches and at least one valid move. */
export function newBoard(): Board {
  for (;;) {
    const b: Board = [];
    for (let r = 0; r < N; r++) {
      const row: number[] = [];
      for (let c = 0; c < N; c++) {
        let k = rnd();
        while ((c >= 2 && row[c - 1] === k && row[c - 2] === k) || (r >= 2 && b[r - 1][c] === k && b[r - 2][c] === k)) k = rnd();
        row.push(k);
      }
      b.push(row);
    }
    if (!findMatches(b).size && findMove(b)) return b;
  }
}

/** Clear given cells (set -1). */
export function clearCells(b: Board, cells: Set<number>): Board {
  const n = b.map((row) => row.slice());
  for (const i of cells) n[Math.floor(i / N)][i % N] = -1;
  return n;
}

/** Drop gems down and refill from the top with random gems. */
export function collapse(b: Board): Board {
  const n = b.map((row) => row.slice());
  for (let c = 0; c < N; c++) {
    const col: number[] = [];
    for (let r = N - 1; r >= 0; r--) if (n[r][c] >= 0) col.push(n[r][c]);
    for (let r = N - 1, i = 0; r >= 0; r--, i++) n[r][c] = i < col.length ? col[i] : rnd();
  }
  return n;
}

/** Shuffle existing gems until there are no matches and a move exists (falls back to a fresh board). */
export function reshuffle(b: Board): Board {
  const flat = b.flat();
  for (let tries = 0; tries < 200; tries++) {
    for (let i = flat.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [flat[i], flat[j]] = [flat[j], flat[i]];
    }
    const n: Board = [];
    for (let r = 0; r < N; r++) n.push(flat.slice(r * N, r * N + N));
    if (!findMatches(n).size && findMove(n)) return n;
  }
  return newBoard();
}
