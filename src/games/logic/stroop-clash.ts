import { randInt, chance, shuffle } from '../kit/rng';

/** Ink colours used in the game (names are what the buttons show). */
export const STROOP_COLORS = [
  { name: 'Red', hex: '#E5402E' },
  { name: 'Blue', hex: '#2F7BFF' },
  { name: 'Green', hex: '#14A866' },
  { name: 'Orange', hex: '#FF7A1A' },
  { name: 'Purple', hex: '#8A4DFF' },
  { name: 'Black', hex: '#17133A' },
] as const;

export interface StroopTrial {
  word: number; // colour index spelled by the word
  ink: number; // colour index the word is printed in (the answer)
  options: number[]; // 4 distinct colour indices, includes ink and word
}

export function makeStroopTrial(prev: StroopTrial | null, congruentP = 0.25): StroopTrial {
  const n = STROOP_COLORS.length;
  let ink = randInt(0, n - 1);
  while (prev && ink === prev.ink) ink = randInt(0, n - 1);
  let word = ink;
  if (!chance(congruentP)) {
    while (word === ink) word = randInt(0, n - 1);
  }
  const opts = new Set<number>([ink, word]);
  const rest = shuffle(Array.from({ length: n }, (_, i) => i).filter((i) => !opts.has(i)));
  while (opts.size < 4) opts.add(rest.pop() as number);
  return { word, ink, options: shuffle([...opts]) };
}
