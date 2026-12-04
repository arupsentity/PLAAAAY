import { SYNONYMS, type SynonymItem } from '../data/synonyms';
import { shuffle } from '../kit/rng';

export interface SynonymQuestion {
  word: string;
  answer: string;
  options: string[];
}

export const toQuestion = (s: SynonymItem): SynonymQuestion => ({ word: s.word, answer: s.answer, options: shuffle([s.answer, ...s.wrong]) });

/** A shuffled deck of all questions; refill with a new deck if it runs out. */
export const makeDeck = (): SynonymQuestion[] => shuffle(SYNONYMS).map(toQuestion);
