/** Block Fit: 8x8 board of booleans/colour ids; pieces are lists of [row, col] offsets. */
export const SIZE = 8;
export type Cells = [number, number][];
export interface Piece { id: number; cells: Cells; colour: number; w: number; h: number }
export type Board = number[]; // -1 empty, else colour index; index = r * SIZE + c

const SHAPES: Cells[] = [
  [[0, 0]],
  [[0, 0], [0, 1]],
  [[0, 0], [1, 0]],
  [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0]],
  [[0, 0], [0, 1], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1]],
  [[0, 1], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [1, 0]],
  [[0, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 0]],
  [[0, 1], [1, 1], [2, 1], [2, 0]],
  [[0, 0], [0, 1], [0, 2], [1, 1]],
  [[0, 0], [0, 1], [1, 1], [1, 2]],
  [[0, 1], [0, 2], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
];

let nextId = 1;
export function randomPiece(colours: number): Piece {
  const cells = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  const h = Math.max(...cells.map((p) => p[0])) + 1;
  const w = Math.max(...cells.map((p) => p[1])) + 1;
  return { id: nextId++, cells, colour: Math.floor(Math.random() * colours), w, h };
}

export const emptyBoard = (): Board => Array(SIZE * SIZE).fill(-1);

export function canPlace(b: Board, p: Piece, r: number, c: number): boolean {
  return p.cells.every(([dr, dc]) => {
    const rr = r + dr;
    const cc = c + dc;
    return rr >= 0 && cc >= 0 && rr < SIZE && cc < SIZE && b[rr * SIZE + cc] < 0;
  });
}

export function fitsAnywhere(b: Board, p: Piece): boolean {
  for (let r = 0; r <= SIZE - p.h; r++) for (let c = 0; c <= SIZE - p.w; c++) if (canPlace(b, p, r, c)) return true;
  return false;
}

/** Place piece and clear full rows/cols. Returns new board, cleared cell indices and line count. */
export function place(b: Board, p: Piece, r: number, c: number): { board: Board; cleared: number[]; lines: number } {
  const n = b.slice();
  for (const [dr, dc] of p.cells) n[(r + dr) * SIZE + c + dc] = p.colour;
  const clear = new Set<number>();
  let lines = 0;
  for (let i = 0; i < SIZE; i++) {
    let row = true;
    let col = true;
    for (let j = 0; j < SIZE; j++) {
      if (n[i * SIZE + j] < 0) row = false;
      if (n[j * SIZE + i] < 0) col = false;
    }
    if (row) {
      lines++;
      for (let j = 0; j < SIZE; j++) clear.add(i * SIZE + j);
    }
    if (col) {
      lines++;
      for (let j = 0; j < SIZE; j++) clear.add(j * SIZE + i);
    }
  }
  for (const i of clear) n[i] = -1;
  return { board: n, cleared: [...clear], lines };
}

/** Points for a placement: 1 per cell placed + 10 per line, doubled-ish for multi-line combos. */
export const placementPoints = (cells: number, lines: number): number => cells + lines * 10 * lines;

/** Anchor (top-left) so that the tapped cell sits near the middle of the piece, clamped to the board. */
export function anchorFor(p: Piece, r: number, c: number): [number, number] {
  const ar = Math.max(0, Math.min(SIZE - p.h, r - Math.floor((p.h - 1) / 2)));
  const ac = Math.max(0, Math.min(SIZE - p.w, c - Math.floor((p.w - 1) / 2)));
  return [ar, ac];
}
