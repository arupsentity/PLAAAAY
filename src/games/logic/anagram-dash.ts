import { WORDS_BY_LEN, isWord } from '../data/words';
import { anagramsOf, isFriendly, sortKey } from '../data/word-utils';
import { pick, shuffle } from '../kit/rng';

export interface AnagramPuzzle {
  /** One valid answer (the word the puzzle was built from). */
  word: string;
  /** Scrambled letters, never spelling any dictionary word. */
  letters: string[];
  /** Every dictionary word that uses exactly these letters. */
  answers: string[];
}

/** Word length for the nth puzzle (0-based count of words already solved). */
export const lengthFor = (solved: number): number => Math.min(7, 4 + Math.floor(solved / 3));

const pools = new Map<number, string[]>();
function poolFor(len: number): string[] {
  let p = pools.get(len);
  if (!p) {
    // Skip simple plurals and words with fewer than 3 distinct letters, so scrambles are interesting.
    p = WORDS_BY_LEN[len].filter((w) => isFriendly(w) && !(w.endsWith('s') && !w.endsWith('ss')) && new Set(w).size >= 3);
    pools.set(len, p);
  }
  return p;
}

/** Shuffle letters until the result is not itself a word (or a variant of the answer). */
export function scramble(word: string): string[] | null {
  for (let t = 0; t < 60; t++) {
    const s = shuffle(word.split(''));
    if (!isWord(s.join(''))) return s;
  }
  return null;
}

export function makePuzzle(len: number, avoid: Set<string> = new Set()): AnagramPuzzle {
  const pool = poolFor(len);
  for (let t = 0; t < 200; t++) {
    const word = pick(pool);
    if (avoid.has(sortKey(word))) continue;
    const letters = scramble(word);
    if (!letters) continue;
    return { word, letters, answers: anagramsOf(word) };
  }
  // Practically unreachable; fall back to any scrambleable word.
  for (const word of pool) {
    const letters = scramble(word);
    if (letters) return { word, letters, answers: anagramsOf(word) };
  }
  throw new Error('No anagram puzzle available');
}

/** True if the guess uses exactly the puzzle letters and is a dictionary word. */
export function isValidAnswer(guess: string, puzzle: AnagramPuzzle): boolean {
  return sortKey(guess) === sortKey(puzzle.word) && isWord(guess);
}

export const pointsFor = (len: number): number => len * 10;
