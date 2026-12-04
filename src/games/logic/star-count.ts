import type { ShapeName } from './same-or-different';

export const ROUNDS = 10;
/** Non-star shapes used as distractors (pentagon and plus look busy, like stars). */
export const OTHER_SHAPES: ShapeName[] = ['circle', 'square', 'triangle', 'diamond', 'pentagon', 'plus', 'hexagon'];

export interface StarRound {
  cols: number;
  cells: (ShapeName | null)[];
  colours: number[]; // palette index per cell
  stars: number;
  options: number[]; // 4 distinct, includes stars
  showMs: number;
}

type Rnd = () => number;
const ri = (rnd: Rnd, lo: number, hi: number) => Math.floor(rnd() * (hi - lo + 1)) + lo;
function shuffleR<T>(a: T[], rnd: Rnd): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** r = 0-based round index. */
export function makeRound(r: number, paletteSize: number, rnd: Rnd = Math.random): StarRound {
  const cols = r < 3 ? 3 : r < 7 ? 4 : 5;
  const n = cols * cols;
  const [lo, hi] = r < 3 ? [2, 4] : r < 7 ? [3, 7] : [5, 10];
  const stars = ri(rnd, lo, hi);
  const fill = r < 3 ? 0.75 : 0.8;
  const others = Math.min(n - stars, Math.round((n - stars) * fill));
  const cells: (ShapeName | null)[] = [
    ...Array<ShapeName>(stars).fill('star'),
    ...Array.from({ length: others }, () => OTHER_SHAPES[ri(rnd, 0, OTHER_SHAPES.length - 1)]),
    ...Array<null>(n - stars - others).fill(null),
  ];
  shuffleR(cells, rnd);
  const colours = cells.map(() => ri(rnd, 0, paletteSize - 1));
  // Four consecutive counts containing the answer at a random position (never below 1), shown in order.
  const start = Math.max(1, stars - ri(rnd, 0, 3));
  const options = [start, start + 1, start + 2, start + 3];
  const showMs = r < 3 ? 2200 : r < 7 ? 2000 : 1900;
  return { cols, cells, colours, stars, options, showMs };
}
