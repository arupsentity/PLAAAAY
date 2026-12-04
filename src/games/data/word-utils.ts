/**
 * Shared helpers for the word games: a "shown word" filter and anagram lookups.
 * The dictionary (words.ts) accepts these words as guesses, but the games never
 * pick them as a word to show or hide, to keep the prompts friendly.
 */
import { getDictionary } from './words';

const AVOID = new Set(
  `gun guns die dies died dead death deaths hang hung weed weeds strip spit spat dumb fat ugly hate hated hates blood bloody
   knife knives stab stabs stabbed abuse fatal drown drowned agony grave graves guilt cruel kill kills killed corpse funeral
   violent warfare tragedy disease illness poverty deficit sheriff liar lice lies vomit coffin bomb bombs`
    .split(/\s+/)
    .filter(Boolean),
);

/** True if the word is fine to display as a prompt or answer. */
export const isFriendly = (w: string): boolean => !AVOID.has(w.toLowerCase());

/** Letters sorted alphabetically — two words are anagrams when their keys match. */
export const sortKey = (w: string): string => w.toLowerCase().split('').sort().join('');

let anagramIndex: Map<string, string[]> | null = null;

/** All dictionary words that use exactly these letters (any order). */
export function anagramsOf(letters: string): string[] {
  if (!anagramIndex) {
    anagramIndex = new Map();
    for (const w of getDictionary()) {
      const k = sortKey(w);
      const list = anagramIndex.get(k);
      if (list) list.push(w);
      else anagramIndex.set(k, [w]);
    }
  }
  return anagramIndex.get(sortKey(letters)) ?? [];
}

/** Count of each letter a–z. */
export function letterCounts(w: string): number[] {
  const c = new Array<number>(26).fill(0);
  for (const ch of w.toLowerCase()) {
    const i = ch.charCodeAt(0) - 97;
    if (i >= 0 && i < 26) c[i]++;
  }
  return c;
}

/** True if `word` can be spelt using the letters in `pool` (each letter used at most as often as it appears). */
export function canMake(word: string, pool: number[]): boolean {
  const c = letterCounts(word);
  for (let i = 0; i < 26; i++) if (c[i] > pool[i]) return false;
  return true;
}
