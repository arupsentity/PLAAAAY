import { randInt, shuffle } from '../kit/rng';

export interface TimesQ {
  a: number;
  b: number;
  answer: number;
  options: number[];
}

/** Multiplication question with three plausible, distinct, positive distractors. */
export function makeTimesQ(level: number): TimesQ {
  const hi = Math.min(12, 6 + Math.floor(level / 3));
  const a = randInt(2, hi);
  const b = randInt(2, 12 > hi + 2 ? hi + 2 : 12);
  const answer = a * b;
  const near = [(a + 1) * b, (a - 1) * b, a * (b + 1), a * (b - 1)];
  const far = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10];
  const pool: number[] = [];
  for (const v of [...shuffle(near), ...shuffle(far)]) {
    if (v > 0 && v !== answer && !pool.includes(v)) pool.push(v);
  }
  // Mostly neighbouring products, sometimes an off-by-one value.
  const picks = pool.slice(0, 2);
  const rest = shuffle(pool.slice(2));
  picks.push(rest[0]);
  return { a, b, answer, options: shuffle([answer, ...picks]) };
}

/** Points multiplier for a streak: x1, then x2 from 5 in a row, x3 from 10, x4 from 15. */
export const streakMultiplier = (streak: number): number => Math.min(4, 1 + Math.floor(streak / 5));
