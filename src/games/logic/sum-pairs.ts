import { randInt, shuffle } from '../kit/rng';

export interface PairBoard {
  target: number;
  cols: number;
  cells: number[];
}

/**
 * Board built from complementary pairs (x, target − x). Removing any two cells that sum to the
 * target keeps the multiset balanced, so the board can always be cleared completely.
 */
export function makePairBoard(level: number): PairBoard {
  const pairs = level === 0 ? 6 : level === 1 ? 8 : 10;
  const cols = 4;
  const target = level === 0 ? 10 : level === 1 ? randInt(12, 20) : level === 2 ? randInt(21, 50) : randInt(40, 99);
  const cells: number[] = [];
  for (let i = 0; i < pairs; i++) {
    const x = randInt(1, target - 1);
    cells.push(x, target - x);
  }
  return { target, cols, cells: shuffle(cells) };
}

/** True when the remaining (non-null) values can be fully paired off to the target. */
export function isClearable(values: (number | null)[], target: number): boolean {
  const counts = new Map<number, number>();
  for (const v of values) if (v !== null) counts.set(v, (counts.get(v) ?? 0) + 1);
  for (const [v, n] of counts) {
    const comp = target - v;
    if (comp === v) {
      if (n % 2) return false;
    } else if ((counts.get(comp) ?? 0) !== n) return false;
  }
  return true;
}
