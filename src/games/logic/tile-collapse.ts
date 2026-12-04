/** Tile Collapse: grid[col][row], row 0 = bottom. -1 = empty. */
export type Grid = number[][];
export const COLS = 8;
export const ROWS = 10;

export function makeGrid(colours: number, cols = COLS, rows = ROWS): Grid {
  for (;;) {
    const g: Grid = [];
    for (let c = 0; c < cols; c++) {
      const col: number[] = [];
      for (let r = 0; r < rows; r++) col.push(Math.floor(Math.random() * colours));
      g.push(col);
    }
    if (hasGroups(g)) return g;
  }
}

export function groupAt(g: Grid, c: number, r: number): [number, number][] {
  const colour = g[c]?.[r];
  if (colour === undefined || colour < 0) return [];
  const out: [number, number][] = [];
  const seen = new Set<number>();
  const stack: [number, number][] = [[c, r]];
  const rows = g[0].length;
  seen.add(c * rows + r);
  while (stack.length) {
    const [x, y] = stack.pop()!;
    out.push([x, y]);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= g.length || ny >= rows) continue;
      if (g[nx][ny] !== colour || seen.has(nx * rows + ny)) continue;
      seen.add(nx * rows + ny);
      stack.push([nx, ny]);
    }
  }
  return out;
}

/** Remove cells, apply gravity and close empty columns (shift left). */
export function removeGroup(g: Grid, cells: [number, number][]): Grid {
  const rows = g[0].length;
  const cols = g.length;
  const kill = new Set(cells.map(([c, r]) => c * rows + r));
  const kept: number[][] = [];
  for (let c = 0; c < cols; c++) {
    const col = g[c].filter((v, r) => v >= 0 && !kill.has(c * rows + r));
    if (col.length) kept.push(col);
  }
  const out: Grid = [];
  for (let c = 0; c < cols; c++) {
    const col = kept[c] ?? [];
    out.push(Array.from({ length: rows }, (_, r) => (r < col.length ? col[r] : -1)));
  }
  return out;
}

export function hasGroups(g: Grid): boolean {
  const rows = g[0].length;
  for (let c = 0; c < g.length; c++)
    for (let r = 0; r < rows; r++) {
      const v = g[c][r];
      if (v < 0) continue;
      if (c + 1 < g.length && g[c + 1][r] === v) return true;
      if (r + 1 < rows && g[c][r + 1] === v) return true;
    }
  return false;
}

export const tilesLeft = (g: Grid): number => g.reduce((s, col) => s + col.filter((v) => v >= 0).length, 0);
export const groupScore = (n: number): number => (n - 1) * (n - 1);
