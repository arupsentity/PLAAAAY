import { chance, pick, randInt } from '../kit/rng';

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
  return true;
}

/** Upper end of the number range: 30 at the start, growing to 200. */
export const primeRangeMax = (answered: number): number => Math.min(200, 30 + answered * 8);

/** About half primes; most non-primes are odd and not multiples of 5 so they are not giveaways. */
export function makePrimeNumber(answered: number, prev?: number): number {
  const max = primeRangeMax(answered);
  const all = Array.from({ length: max - 1 }, (_, i) => i + 2).filter((n) => n !== prev);
  const primes = all.filter(isPrime);
  const composites = all.filter((n) => !isPrime(n));
  if (chance(0.5)) return pick(primes);
  const tricky = composites.filter((n) => n % 2 !== 0 && n % 5 !== 0);
  if (tricky.length && chance(0.7)) return pick(tricky);
  return composites.length ? pick(composites) : randInt(4, max);
}

export function smallestFactor(n: number): number | null {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return null;
}
