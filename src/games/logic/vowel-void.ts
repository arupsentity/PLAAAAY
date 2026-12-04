import { CATEGORIES } from '../data/categories';
import { pick, shuffle } from '../kit/rng';

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const isVowel = (ch: string) => VOWELS.has(ch);

/** "banana" → "b_n_n_" (Y counts as a consonant). */
export const blank = (w: string): string => w.replace(/[aeiou]/g, '_');

/** True if `w` fits the blanked pattern: same consonants in the same places, a vowel in every blank. */
export function fitsPattern(w: string, pattern: string): boolean {
  if (w.length !== pattern.length) return false;
  for (let i = 0; i < w.length; i++) {
    const p = pattern[i];
    if (p === '_' ? !isVowel(w[i]) : w[i] !== p) return false;
  }
  return true;
}

export interface VowelQuestion {
  word: string;
  category: string;
  pattern: string;
  options: string[];
}

interface Entry {
  word: string;
  category: string;
}

const ENTRIES: Entry[] = CATEGORIES.flatMap((c) => c.words.map((word) => ({ word, category: c.name })));

const vowelCount = (w: string) => w.split('').filter(isVowel).length;
/** Words with 2+ vowels and 2+ consonants, so the puzzle is neither trivial nor empty. */
const PLAYABLE = ENTRIES.filter((e) => e.word.length >= 4 && e.word.length <= 10 && vowelCount(e.word) >= 2 && e.word.length - vowelCount(e.word) >= 2);

/** Build a question; `level` raises the word length over time. */
export function makeVowelQuestion(level: number, avoid: Set<string>): VowelQuestion {
  const minLen = level < 4 ? 4 : level < 10 ? 5 : 6;
  const maxLen = level < 4 ? 6 : 10;
  let pool = PLAYABLE.filter((e) => e.word.length >= minLen && e.word.length <= maxLen && !avoid.has(e.word));
  if (pool.length < 5) pool = PLAYABLE.filter((e) => !avoid.has(e.word));
  if (pool.length < 5) pool = PLAYABLE;
  const target = pick(pool);
  const pattern = blank(target.word);
  // Distractors: words that do not fit the pattern. Prefer same category and similar length so the hint is not a giveaway.
  const notFit = (e: Entry) => e.word !== target.word && !fitsPattern(e.word, pattern);
  const near = (e: Entry) => Math.abs(e.word.length - target.word.length) <= 1;
  const tiers = [
    ENTRIES.filter((e) => e.category === target.category && near(e) && notFit(e)),
    ENTRIES.filter((e) => e.category === target.category && notFit(e)),
    ENTRIES.filter((e) => near(e) && notFit(e)),
  ];
  const chosen: string[] = [];
  for (const tier of tiers)
    for (const e of shuffle(tier)) {
      if (chosen.length === 3) break;
      if (!chosen.includes(e.word)) chosen.push(e.word);
    }
  return { word: target.word, category: target.category, pattern, options: shuffle([target.word, ...chosen]) };
}
