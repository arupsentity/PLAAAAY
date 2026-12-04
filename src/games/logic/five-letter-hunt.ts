import { FIVE_ALL, FIVE_ANSWERS } from '../data/five';
import { isFriendly } from '../data/word-utils';
import { pick } from '../kit/rng';

export type Mark = 'correct' | 'present' | 'absent';
export const MAX_TRIES = 6;

const VALID = new Set(FIVE_ALL);
const ANSWERS = FIVE_ANSWERS.filter(isFriendly);

export const isValidGuess = (w: string): boolean => VALID.has(w.toLowerCase());
export const pickAnswer = (): string => pick(ANSWERS);

/**
 * Two-pass marking with correct handling of repeated letters:
 * exact matches first, then "present" only while unmatched copies of that letter remain in the answer.
 */
export function scoreGuess(guess: string, answer: string): Mark[] {
  const marks: Mark[] = new Array(5).fill('absent');
  const remaining = new Map<string, number>();
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) marks[i] = 'correct';
    else remaining.set(answer[i], (remaining.get(answer[i]) ?? 0) + 1);
  }
  for (let i = 0; i < 5; i++) {
    if (marks[i] === 'correct') continue;
    const n = remaining.get(guess[i]) ?? 0;
    if (n > 0) {
      marks[i] = 'present';
      remaining.set(guess[i], n - 1);
    }
  }
  return marks;
}

const RANK: Record<Mark, number> = { absent: 0, present: 1, correct: 2 };

/** Best-known state for each letter across all guesses (for colouring the keyboard). */
export function keyStates(rows: { word: string; marks: Mark[] }[]): Map<string, Mark> {
  const m = new Map<string, Mark>();
  for (const r of rows)
    r.word.split('').forEach((ch, i) => {
      const cur = m.get(ch);
      if (!cur || RANK[r.marks[i]] > RANK[cur]) m.set(ch, r.marks[i]);
    });
  return m;
}
