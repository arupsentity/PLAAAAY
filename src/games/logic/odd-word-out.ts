import { ODD_SETS, type OddSet } from '../data/odd-word';
import { sample, shuffle } from '../kit/rng';

export const ROUNDS = 12;

export interface OddRound {
  set: OddSet;
  options: string[];
}

/** 12 distinct sets, each with its four words shuffled. Sets sharing an odd word are not used together. */
export function makeRounds(): OddRound[] {
  const out: OddRound[] = [];
  const usedWords = new Set<string>();
  for (const set of sample(ODD_SETS, ODD_SETS.length)) {
    const all = [...set.members, set.odd].map((w) => w.toLowerCase());
    if (usedWords.has(set.odd.toLowerCase())) continue;
    all.forEach((w) => usedWords.add(w));
    out.push({ set, options: shuffle([...set.members, set.odd]) });
    if (out.length === ROUNDS) break;
  }
  return out;
}
