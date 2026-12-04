import { shuffle, randInt } from '../kit/rng';
import { SHAPES } from './pair-flip';

export interface Piece {
  shape: number;
  color: number; // index into SYMBOL_COLORS
}

export const MP_COLORS = [0, 1, 2, 3, 4, 5, 6]; // excludes black for clarity

const same = (a: Piece, b: Piece) => a.shape === b.shape && a.color === b.color;

export interface MissingRound {
  items: Piece[]; // the full set shown first
  missing: Piece;
  rest: Piece[]; // the set without the missing piece, shuffled
  options: Piece[]; // 4 options: the missing piece plus 3 never-shown pieces
}

export const setSizeFor = (round: number): number => [4, 4, 5, 5, 6, 6, 7, 8, 8, 9][Math.min(round, 9)];

export function makeMissingRound(k: number): MissingRound {
  const shapes = shuffle(SHAPES.map((_, i) => i)).slice(0, k);
  const items: Piece[] = shapes.map((shape) => ({ shape, color: MP_COLORS[randInt(0, MP_COLORS.length - 1)] }));
  const mi = randInt(0, k - 1);
  const missing = items[mi];
  const rest = shuffle(items.filter((_, i) => i !== mi));
  const used = (p: Piece) => items.some((q) => same(p, q));
  const distractors: Piece[] = [];
  const add = (p: Piece) => {
    if (!used(p) && !distractors.some((q) => same(p, q))) distractors.push(p);
  };
  // Lures: the missing shape in another colour, and an unshown shape in the missing colour.
  const otherColors = shuffle(MP_COLORS.filter((c) => c !== missing.color));
  add({ shape: missing.shape, color: otherColors[0] });
  const unshown = shuffle(SHAPES.map((_, i) => i).filter((s) => !shapes.includes(s)));
  if (unshown.length) add({ shape: unshown[0], color: missing.color });
  let guard = 0;
  while (distractors.length < 3 && guard++ < 500) {
    const shape = chancePick(shapes, unshown);
    add({ shape, color: MP_COLORS[randInt(0, MP_COLORS.length - 1)] });
  }
  return { items, missing, rest, options: shuffle([missing, ...distractors.slice(0, 3)]) };
}

function chancePick(a: number[], b: number[]): number {
  const pool = b.length && Math.random() < 0.5 ? b : a;
  return pool[randInt(0, pool.length - 1)];
}
