import { WORDS_BY_LEN, getDictionary } from '../data/words';
import { canMake, isFriendly, letterCounts } from '../data/word-utils';
import { pick, shuffle } from '../kit/rng';

export const MIN_LEN = 3;
export const MIN_WORDS = 15;

/** Points by word length: longer words are worth much more. */
export const POINTS: Record<number, number> = { 3: 1, 4: 2, 5: 4, 6: 7, 7: 12 };
export const pointsFor = (w: string): number => POINTS[Math.min(7, w.length)] ?? 0;

export interface LetterSet {
  base: string;
  letters: string[];
  /** Every dictionary word (3+ letters) that can be made from the letters. */
  possible: string[];
}

export function wordsFrom(letters: string): string[] {
  const pool = letterCounts(letters);
  const out: string[] = [];
  for (const w of getDictionary()) if (w.length >= MIN_LEN && w.length <= letters.length && canMake(w, pool)) out.push(w);
  return out.sort((a, b) => b.length - a.length || a.localeCompare(b));
}

const BASES = WORDS_BY_LEN[7].filter((w) => isFriendly(w) && !w.endsWith('s'));

/** A 7-letter base word with plenty of shorter words inside it. */
export function makeLetterSet(): LetterSet {
  let bestSet: LetterSet | null = null;
  for (let t = 0; t < 40; t++) {
    const base = pick(BASES);
    const possible = wordsFrom(base);
    if (!bestSet || possible.length > bestSet.possible.length) bestSet = { base, letters: shuffle(base.split('')), possible };
    if (possible.length >= MIN_WORDS) return { base, letters: shuffle(base.split('')), possible };
  }
  return bestSet as LetterSet;
}

export type Verdict = 'ok' | 'short' | 'unknown' | 'repeat' | 'letters';

export function judge(word: string, set: LetterSet, found: string[]): Verdict {
  const w = word.toLowerCase();
  if (w.length < MIN_LEN) return 'short';
  if (!canMake(w, letterCounts(set.base))) return 'letters';
  if (found.includes(w)) return 'repeat';
  if (!set.possible.includes(w)) return 'unknown';
  return 'ok';
}
