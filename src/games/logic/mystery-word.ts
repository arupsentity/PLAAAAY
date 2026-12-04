import { CATEGORIES } from '../data/categories';
import { pick } from '../kit/rng';

export const MAX_WRONG = 6;

export interface MysteryWord {
  word: string;
  category: string;
}

/** Candidate words: 4–10 letters, letters only. */
export const MYSTERY_POOL: MysteryWord[] = CATEGORIES.flatMap((c) =>
  c.words.filter((w) => /^[a-z]{4,10}$/.test(w)).map((w) => ({ word: w, category: c.name })),
);

/** Pick a word not used yet this run. Early words have more distinct letters (easier to hit). */
export function pickMystery(used: Set<string>, solved: number): MysteryWord {
  const fresh = MYSTERY_POOL.filter((m) => !used.has(m.word));
  const pool = fresh.length ? fresh : MYSTERY_POOL;
  // Longer words reveal more per correct guess, so start with 6+ letters and widen later.
  const minLen = solved < 3 ? 6 : solved < 6 ? 5 : 4;
  const sized = pool.filter((m) => m.word.length >= minLen);
  return pick(sized.length ? sized : pool);
}

export const isSolved = (word: string, guessed: Set<string>): boolean => word.split('').every((ch) => guessed.has(ch));

export const wrongCount = (word: string, guessed: Set<string>): number => [...guessed].filter((ch) => !word.includes(ch)).length;
