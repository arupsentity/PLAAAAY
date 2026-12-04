/**
 * Shape path data (viewBox 0 0 100 100) shared by Same or Different, Shape Sorter and Star Count.
 * `round` marks shapes with no corners.
 */
const polygon = (n: number, r: number, rot = -Math.PI / 2, cx = 50, cy = 52): string =>
  Array.from({ length: n }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / n;
    return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(' ') + ' Z';

const star = (n: number, ro: number, ri: number, cx = 50, cy = 53): string =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const r = i % 2 ? ri : ro;
    return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(' ') + ' Z';

const ellipse = (rx: number, ry: number) => `M${50 - rx} 50 A${rx} ${ry} 0 1 0 ${50 + rx} 50 A${rx} ${ry} 0 1 0 ${50 - rx} 50 Z`;

export const SHAPES = {
  circle: { d: ellipse(42, 42), round: true, evenOdd: false },
  oval: { d: ellipse(44, 28), round: true, evenOdd: false },
  ring: { d: `${ellipse(43, 43)} ${ellipse(22, 22)}`, round: true, evenOdd: true },
  egg: { d: 'M50 6 C76 6 90 44 90 62 C90 82 72 94 50 94 C28 94 10 82 10 62 C10 44 24 6 50 6 Z', round: true, evenOdd: false },
  square: { d: 'M12 12 H88 V88 H12 Z', round: false, evenOdd: false },
  triangle: { d: 'M50 8 L93 88 H7 Z', round: false, evenOdd: false },
  diamond: { d: 'M50 4 L92 50 L50 96 L8 50 Z', round: false, evenOdd: false },
  star: { d: star(5, 47, 19), round: false, evenOdd: false },
  plus: { d: 'M37 8 H63 V37 H92 V63 H63 V92 H37 V63 H8 V37 H37 Z', round: false, evenOdd: false },
  hexagon: { d: polygon(6, 44, 0, 50, 50), round: false, evenOdd: false },
  pentagon: { d: polygon(5, 45), round: false, evenOdd: false },
} as const;

export type ShapeName = keyof typeof SHAPES;

/** Symbols used in Same or Different: clearly distinct silhouettes. */
export const SD_SYMBOLS: ShapeName[] = ['triangle', 'circle', 'square', 'diamond', 'star', 'plus', 'hexagon'];

export interface Pair {
  a: ShapeName[];
  b: ShapeName[];
  same: boolean;
}

type Rnd = () => number;
const ri = (rnd: Rnd, lo: number, hi: number) => Math.floor(rnd() * (hi - lo + 1)) + lo;

export const lengthFor = (correct: number): number => Math.min(8, 3 + Math.floor(correct / 4));

export const equalRows = (a: readonly ShapeName[], b: readonly ShapeName[]): boolean => a.length === b.length && a.every((s, i) => s === b[i]);

export function makePair(len: number, rnd: Rnd = Math.random): Pair {
  const a = Array.from({ length: len }, () => SD_SYMBOLS[ri(rnd, 0, SD_SYMBOLS.length - 1)]);
  if (rnd() < 0.5) return { a, b: a.slice(), same: true };
  const b = a.slice();
  // Option 1: swap two neighbouring, different symbols.
  const swappable = a.map((s, i) => (i < len - 1 && s !== a[i + 1] ? i : -1)).filter((i) => i >= 0);
  if (rnd() < 0.35 && swappable.length) {
    const i = swappable[ri(rnd, 0, swappable.length - 1)];
    [b[i], b[i + 1]] = [b[i + 1], b[i]];
  } else {
    // Option 2: replace one symbol with a different one.
    const i = ri(rnd, 0, len - 1);
    const others = SD_SYMBOLS.filter((s) => s !== a[i]);
    b[i] = others[ri(rnd, 0, others.length - 1)];
  }
  return { a, b, same: false };
}
