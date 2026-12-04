import { WORDS_BY_LEN } from '../data/words';
import { isFriendly } from '../data/word-utils';
import { pick } from '../kit/rng';

const POOLS: Record<number, string[]> = {};
const poolFor = (len: number) => (POOLS[len] ??= WORDS_BY_LEN[len].filter(isFriendly));

/** Word for position `index` in the stream: short words first, longer ones mixed in later. */
export function nextWord(index: number, prev?: string): string {
  const maxLen = index < 8 ? 4 : index < 20 ? 5 : index < 35 ? 6 : 7;
  for (let t = 0; t < 10; t++) {
    const len = 3 + Math.floor(Math.random() * (maxLen - 2));
    const w = pick(poolFor(len));
    if (w !== prev) return w;
  }
  return pick(poolFor(4));
}

export function makeStream(count: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(nextWord(i, out[i - 1]));
  return out;
}

/**
 * Words per minute using the standard 5-characters-per-word convention:
 * characters of correctly typed words plus one space each, divided by 5, per minute.
 */
export function wpm(correctChars: number, seconds: number): number {
  if (seconds <= 0) return 0;
  return Math.round(correctChars / 5 / (seconds / 60));
}

export function accuracy(correct: number, attempted: number): number {
  return attempted ? Math.round((correct / attempted) * 100) : 100;
}
