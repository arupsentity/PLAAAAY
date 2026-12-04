import { randInt, shuffle } from '../kit/rng';

/** A side of the equation: coef·x + konst. */
export interface Side {
  coef: number;
  konst: number;
}

export interface BalanceQ {
  left: Side;
  right: Side;
  x: number;
  options: number[];
}

export function sideText(s: Side): string {
  const parts: string[] = [];
  if (s.coef === 1) parts.push('x');
  else if (s.coef > 1) parts.push(`${s.coef}x`);
  if (s.konst > 0 || parts.length === 0) parts.push(String(s.konst));
  return parts.join(' + ');
}

export const solves = (q: { left: Side; right: Side }, x: number): boolean =>
  q.left.coef * x + q.left.konst === q.right.coef * x + q.right.konst;

/** Equations with positive integer solutions, getting harder each round (x on both sides later). */
export function makeBalanceQ(round: number): BalanceQ {
  const x = randInt(2, round < 6 ? 10 : 15);
  let left: Side;
  let right: Side;
  if (round < 2) {
    left = { coef: 1, konst: randInt(2, 12) };
    right = { coef: 0, konst: 0 };
  } else if (round < 4) {
    left = { coef: randInt(2, 6), konst: 0 };
    right = { coef: 0, konst: 0 };
  } else if (round < 6) {
    left = { coef: randInt(2, 5), konst: randInt(1, 15) };
    right = { coef: 0, konst: 0 };
  } else {
    const c = randInt(1, round < 8 ? 2 : 4);
    left = { coef: c + randInt(1, 3), konst: randInt(1, 12) };
    right = { coef: c, konst: 0 };
  }
  // Fill the right-hand constant so the equation balances at x.
  right.konst = left.coef * x + left.konst - right.coef * x;
  const cands = shuffle([x + 1, x - 1, x + 2, x - 2, x + 3, x * 2, x + left.konst, Math.max(1, x - 3)]);
  const wrong: number[] = [];
  for (const c of cands) {
    if (wrong.length === 3) break;
    if (c > 0 && c !== x && !wrong.includes(c) && !solves({ left, right }, c)) wrong.push(c);
  }
  return { left, right, x, options: shuffle([x, ...wrong]) };
}
