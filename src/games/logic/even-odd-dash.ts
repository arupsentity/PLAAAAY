export const LIVES = 3;

/** Number of digits for the next number: 1 at the start, one more every 5 points, up to 6. */
export const digitsFor = (score: number): number => Math.min(6, 1 + Math.floor(score / 5));

/** Seconds for a number to fall to the line: 3.4 s at the start, 1.3 s at the fastest. */
export const fallTimeFor = (score: number): number => Math.max(1.3, 3.4 - score * 0.07);

export function makeNumber(digits: number, rnd: () => number = Math.random): number {
  if (digits <= 1) return Math.floor(rnd() * 10);
  const lo = 10 ** (digits - 1);
  return lo + Math.floor(rnd() * (9 * lo));
}

export const isEven = (n: number): boolean => n % 2 === 0;
