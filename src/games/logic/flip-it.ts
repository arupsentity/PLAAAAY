/** 6x6 reversi-style board. 0 empty, 1 player, 2 computer. */
export const SIZE = 6;

const DIRS: [number, number][] = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

export function initial(): number[] {
  const b = Array(SIZE * SIZE).fill(0);
  const m = SIZE / 2;
  b[(m - 1) * SIZE + (m - 1)] = 2;
  b[m * SIZE + m] = 2;
  b[(m - 1) * SIZE + m] = 1;
  b[m * SIZE + (m - 1)] = 1;
  return b;
}

/** Discs that would flip if `who` played at i (empty array = illegal). */
export function flips(b: number[], i: number, who: number): number[] {
  if (b[i] !== 0) return [];
  const opp = 3 - who;
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  const out: number[] = [];
  for (const [dr, dc] of DIRS) {
    const line: number[] = [];
    let rr = r + dr;
    let cc = c + dc;
    while (rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE && b[rr * SIZE + cc] === opp) {
      line.push(rr * SIZE + cc);
      rr += dr;
      cc += dc;
    }
    if (line.length && rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE && b[rr * SIZE + cc] === who) out.push(...line);
  }
  return out;
}

export function legalMoves(b: number[], who: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < b.length; i++) if (flips(b, i, who).length) out.push(i);
  return out;
}

export function apply(b: number[], i: number, who: number): { board: number[]; flipped: number[] } {
  const f = flips(b, i, who);
  const out = b.slice();
  if (!f.length) return { board: out, flipped: [] };
  out[i] = who;
  for (const j of f) out[j] = who;
  return { board: out, flipped: f };
}

export const count = (b: number[], who: number): number => b.filter((v) => v === who).length;

/** Positional weights: corners are strong, squares next to corners are risky. */
export const WEIGHTS = [
  100, -25, 10, 10, -25, 100,
  -25, -40, 1, 1, -40, -25,
  10, 1, 3, 3, 1, 10,
  10, 1, 3, 3, 1, 10,
  -25, -40, 1, 1, -40, -25,
  100, -25, 10, 10, -25, 100,
];

/** Greedy choice: flips + positional weight, with a penalty for handing the opponent a corner. */
export function chooseMove(b: number[], who: number): number | null {
  const moves = legalMoves(b, who);
  if (!moves.length) return null;
  const corners = [0, SIZE - 1, SIZE * (SIZE - 1), SIZE * SIZE - 1];
  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const { board, flipped } = apply(b, m, who);
    let s = flipped.length * 2 + WEIGHTS[m] + Math.random();
    const oppMoves = legalMoves(board, 3 - who);
    if (oppMoves.some((x) => corners.includes(x))) s -= 60;
    if (!oppMoves.length) s += 15;
    if (s > bestScore) {
      bestScore = s;
      best = m;
    }
  }
  return best;
}
