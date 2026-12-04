/** Rounds (0-based) from which option labels are printed in misleading colours: "from round 8". */
export const TRICK_FROM = 7;

export interface ColourQuestion {
  answer: number; // colour index
  options: number[]; // 4 distinct colour indices, includes answer
  /** Ink colour index for each option label, or null for plain labels. */
  inks: number[] | null;
}

type Rnd = () => number;
const ri = (rnd: Rnd, lo: number, hi: number) => Math.floor(rnd() * (hi - lo + 1)) + lo;
function shuffleR<T>(a: T[], rnd: Rnd): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * n = number of colours. Misleading inks: no label is printed in its own colour,
 * and one wrong label is printed in the swatch colour to tempt you.
 */
export function makeQuestion(round: number, n: number, prev: number | null, rnd: Rnd = Math.random): ColourQuestion {
  let answer = ri(rnd, 0, n - 1);
  if (answer === prev) answer = (answer + ri(rnd, 1, n - 1)) % n;
  const others = shuffleR(
    Array.from({ length: n }, (_, i) => i).filter((i) => i !== answer),
    rnd,
  ).slice(0, 3);
  const options = shuffleR([answer, ...others], rnd);
  if (round < TRICK_FROM) return { answer, options, inks: null };
  const decoy = options.find((o) => o !== answer)!;
  const inks = options.map((o) => {
    if (o === decoy) return answer;
    const pool = Array.from({ length: n }, (_, i) => i).filter((i) => i !== o && i !== answer);
    return pool[ri(rnd, 0, pool.length - 1)];
  });
  return { answer, options, inks };
}
