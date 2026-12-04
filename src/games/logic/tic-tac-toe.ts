import { pick } from '../kit/rng';

export type Mark = 'X' | 'O';
export type Cell = Mark | null;

export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function winner(b: Cell[]): { who: Mark | 'draw'; line: number[] } | null {
  for (const l of LINES) {
    const v = b[l[0]];
    if (v && v === b[l[1]] && v === b[l[2]]) return { who: v, line: l };
  }
  if (b.every((c) => c !== null)) return { who: 'draw', line: [] };
  return null;
}

const other = (m: Mark): Mark => (m === 'X' ? 'O' : 'X');

/** Score from `me`'s perspective with `turn` to move. Faster wins score higher. */
function minimax(b: Cell[], turn: Mark, me: Mark, depth: number): number {
  const w = winner(b);
  if (w) return w.who === 'draw' ? 0 : w.who === me ? 10 - depth : depth - 10;
  let best = turn === me ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = turn;
    const s = minimax(b, other(turn), me, depth + 1);
    b[i] = null;
    best = turn === me ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}

/** Perfect move for `me` (random among equally good moves). */
export function bestMove(board: Cell[], me: Mark): number {
  const b = board.slice();
  let bestScore = -Infinity;
  let moves: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = me;
    const s = minimax(b, other(me), me, 1);
    b[i] = null;
    if (s > bestScore) {
      bestScore = s;
      moves = [i];
    } else if (s === bestScore) moves.push(i);
  }
  return pick(moves);
}

export function randomMove(b: Cell[]): number {
  return pick(b.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0));
}
