/** 7 columns x 6 rows. Index = row * COLS + col, row 0 is the TOP. 0 empty, 1 player, 2 computer. */
export const COLS = 7;
export const ROWS = 6;

export function dropRow(b: number[], col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) if (b[r * COLS + col] === 0) return r;
  return -1;
}

export function play(b: number[], col: number, who: number): { board: number[]; row: number } | null {
  const r = dropRow(b, col);
  if (r < 0) return null;
  const out = b.slice();
  out[r * COLS + col] = who;
  return { board: out, row: r };
}

const DIRS: [number, number][] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

/** Winning line (4+ cells) if `who` has one, else null. */
export function winLine(b: number[], who: number): number[] | null {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (b[r * COLS + c] !== who) continue;
      for (const [dr, dc] of DIRS) {
        const cells: number[] = [];
        for (let k = 0; k < 4; k++) {
          const rr = r + dr * k;
          const cc = c + dc * k;
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || b[rr * COLS + cc] !== who) break;
          cells.push(rr * COLS + cc);
        }
        if (cells.length === 4) return cells;
      }
    }
  return null;
}

export const isFull = (b: number[]): boolean => b.slice(0, COLS).every((v) => v !== 0);

export function validCols(b: number[]): number[] {
  const out: number[] = [];
  for (let c = 0; c < COLS; c++) if (b[c] === 0) out.push(c);
  return out;
}

// All length-4 windows, precomputed.
const WINDOWS: number[][] = (() => {
  const out: number[][] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      for (const [dr, dc] of DIRS) {
        const er = r + dr * 3;
        const ec = c + dc * 3;
        if (er < 0 || er >= ROWS || ec < 0 || ec >= COLS) continue;
        out.push([0, 1, 2, 3].map((k) => (r + dr * k) * COLS + (c + dc * k)));
      }
  return out;
})();

const CENTRE_W = [0, 1, 2, 4, 2, 1, 0];

/** Heuristic from `me`'s point of view. */
export function evaluate(b: number[], me: number): number {
  const opp = 3 - me;
  let s = 0;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const v = b[r * COLS + c];
      if (v === me) s += CENTRE_W[c] * 3;
      else if (v === opp) s -= CENTRE_W[c] * 3;
    }
  for (const w of WINDOWS) {
    let m = 0;
    let o = 0;
    for (const i of w) {
      if (b[i] === me) m++;
      else if (b[i] === opp) o++;
    }
    if (m && o) continue;
    if (m === 3) s += 50;
    else if (m === 2) s += 10;
    else if (o === 3) s -= 60;
    else if (o === 2) s -= 10;
  }
  return s;
}

const ORDER = [3, 2, 4, 1, 5, 0, 6];
const WIN = 1_000_000;

function negamax(b: number[], depth: number, alpha: number, beta: number, who: number): number {
  const opp = 3 - who;
  let any = false;
  for (const c of ORDER) {
    const r = dropRow(b, c);
    if (r < 0) continue;
    any = true;
    b[r * COLS + c] = who;
    const won = winLine(b, who) !== null;
    b[r * COLS + c] = 0;
    if (won) return WIN + depth;
  }
  if (!any) return 0;
  if (depth === 0) return evaluate(b, who);
  let best = -Infinity;
  for (const c of ORDER) {
    const r = dropRow(b, c);
    if (r < 0) continue;
    b[r * COLS + c] = who;
    const v = -negamax(b, depth - 1, -beta, -alpha, opp);
    b[r * COLS + c] = 0;
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}

/** Choose a column for `who`: immediate win, else immediate block, else alpha-beta search. */
export function chooseMove(board: number[], who: number, depth = 5): number {
  const b = board.slice();
  const opp = 3 - who;
  const cols = validCols(b);
  for (const c of cols) {
    const p = play(b, c, who);
    if (p && winLine(p.board, who)) return c;
  }
  for (const c of cols) {
    const p = play(b, c, opp);
    if (p && winLine(p.board, opp)) return c;
  }
  let bestCol = cols[0];
  let bestVal = -Infinity;
  for (const c of ORDER) {
    const r = dropRow(b, c);
    if (r < 0) continue;
    b[r * COLS + c] = who;
    const v = -negamax(b, depth - 1, -Infinity, -bestVal, opp) + (Math.random() - 0.5); // tiny noise for variety
    b[r * COLS + c] = 0;
    if (v > bestVal) {
      bestVal = v;
      bestCol = c;
    }
  }
  return bestCol;
}
