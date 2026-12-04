import { SPELL_PAIRS, type SpellPair } from '../data/misspellings';
import { chance, shuffle } from '../kit/rng';

export interface SpellCard {
  shown: string;
  correct: boolean;
  right: string;
}

export const toCard = (p: SpellPair): SpellCard => {
  const correct = chance(0.5);
  return { shown: correct ? p.right : p.wrong, correct, right: p.right };
};

/** Every pair once, in random order, each shown either spelt correctly or misspelt. */
export const makeSpellDeck = (): SpellCard[] => shuffle(SPELL_PAIRS).map(toCard);
