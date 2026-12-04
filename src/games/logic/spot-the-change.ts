import { randInt, sample, range, chance } from '../kit/rng';

export interface Item {
  shape: number;
  color: number;
}

/** Shapes and colours used (indices into SHAPES / SYMBOL_COLORS). */
export const STC_SHAPES = [0, 1, 2, 4, 6];
export const STC_COLORS = [0, 1, 2, 3, 4];

export interface ChangeRound {
  cols: number;
  before: (Item | null)[];
  after: (Item | null)[];
  changed: number;
  kind: 'shape' | 'colour';
}

export function roundSize(level: number): { cols: number; count: number } {
  const count = Math.min(3 + level, 18);
  const cols = count <= 8 ? 3 : count <= 12 ? 4 : 5;
  return { cols, count: Math.min(count, cols * cols - 1) };
}

export function makeChangeRound(level: number): ChangeRound {
  const { cols, count } = roundSize(level);
  const cells = sample(range(cols * cols), count);
  const before: (Item | null)[] = Array(cols * cols).fill(null);
  for (const c of cells) before[c] = { shape: STC_SHAPES[randInt(0, STC_SHAPES.length - 1)], color: STC_COLORS[randInt(0, STC_COLORS.length - 1)] };
  const changed = cells[randInt(0, cells.length - 1)];
  const old = before[changed] as Item;
  const kind: 'shape' | 'colour' = chance(0.5) ? 'shape' : 'colour';
  let next: Item;
  if (kind === 'shape') {
    const others = STC_SHAPES.filter((s) => s !== old.shape);
    next = { shape: others[randInt(0, others.length - 1)], color: old.color };
  } else {
    const others = STC_COLORS.filter((c) => c !== old.color);
    next = { shape: old.shape, color: others[randInt(0, others.length - 1)] };
  }
  const after = before.slice();
  after[changed] = next;
  return { cols, before, after, changed, kind };
}
