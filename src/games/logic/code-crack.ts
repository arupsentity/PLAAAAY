import { randInt } from '../kit/rng';

export const PEGS = 4;
export const COLOURS = 6;
export const MAX_GUESSES = 10;

export function secret(): number[] {
  return Array.from({ length: PEGS }, () => randInt(0, COLOURS - 1));
}

/** exact = right colour in the right place; colour = right colour, wrong place (duplicates counted correctly). */
export function feedback(secretCode: number[], guess: number[]): { exact: number; colour: number } {
  let exact = 0;
  const cs = Array(COLOURS).fill(0);
  const cg = Array(COLOURS).fill(0);
  for (let i = 0; i < secretCode.length; i++) {
    if (secretCode[i] === guess[i]) exact++;
    else {
      cs[secretCode[i]]++;
      cg[guess[i]]++;
    }
  }
  let colour = 0;
  for (let k = 0; k < COLOURS; k++) colour += Math.min(cs[k], cg[k]);
  return { exact, colour };
}
