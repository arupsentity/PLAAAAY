import { randInt, chance, pick } from '../kit/rng';

export type Cell = [number, number];

export function normalize(cells: Cell[]): Cell[] {
  const minX = Math.min(...cells.map((c) => c[0]));
  const minY = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - minX, y - minY] as Cell).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

export const keyOf = (cells: Cell[]): string =>
  normalize(cells)
    .map(([x, y]) => `${x},${y}`)
    .join(';');

export const rotate = (cells: Cell[]): Cell[] => normalize(cells.map(([x, y]) => [-y, x] as Cell));
export const mirror = (cells: Cell[]): Cell[] => normalize(cells.map(([x, y]) => [-x, y] as Cell));

export function rotateK(cells: Cell[], k: number): Cell[] {
  let c = normalize(cells);
  for (let i = 0; i < ((k % 4) + 4) % 4; i++) c = rotate(c);
  return c;
}

export function rotationKeys(cells: Cell[]): Set<string> {
  const s = new Set<string>();
  for (let k = 0; k < 4; k++) s.add(keyOf(rotateK(cells, k)));
  return s;
}

/** A shape is chiral when no rotation of it equals its mirror image. */
export function isChiral(cells: Cell[]): boolean {
  return !rotationKeys(cells).has(keyOf(mirror(cells)));
}

export function randomPolyomino(n: number): Cell[] {
  const set = new Map<string, Cell>([['0,0', [0, 0]]]);
  while (set.size < n) {
    const [x, y] = pick([...set.values()]);
    const [dx, dy] = pick([
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const);
    const c: Cell = [x + dx, y + dy];
    set.set(`${c[0]},${c[1]}`, c);
  }
  return normalize([...set.values()]);
}

export interface MirrorTrial {
  a: Cell[];
  b: Cell[];
  answer: 'same' | 'mirror';
}

/** Largest bounding box side allowed so shapes fit the 5x5 display. */
export const MAX_SPAN = 5;
const span = (c: Cell[]) => Math.max(...c.map((p) => p[0]), ...c.map((p) => p[1])) + 1;

export function makeMirrorTrial(): MirrorTrial {
  for (;;) {
    const shape = randomPolyomino(randInt(5, 7));
    if (span(shape) > MAX_SPAN || !isChiral(shape)) continue;
    const a = rotateK(shape, randInt(0, 3));
    const isMirror = chance(0.5);
    const base = isMirror ? mirror(a) : a;
    const aKey = keyOf(a);
    // Prefer an orientation that does not look identical to the first shape.
    const ks = [1, 2, 3, ...(isMirror ? [0] : [])].sort(() => Math.random() - 0.5);
    let b = rotateK(base, ks[0]);
    for (const k of ks) {
      const cand = rotateK(base, k);
      if (keyOf(cand) !== aKey) {
        b = cand;
        break;
      }
    }
    return { a, b, answer: isMirror ? 'mirror' : 'same' };
  }
}
