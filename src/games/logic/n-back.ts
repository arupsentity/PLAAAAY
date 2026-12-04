import { pick, sample, range } from '../kit/rng';

export const NBACK_LETTERS = ['B', 'C', 'D', 'F', 'H', 'K', 'L', 'M', 'P', 'R', 'S', 'T'];

/** Sequence of `len` letters where exactly `targets` positions match the letter `n` steps back. */
export function makeNBackSequence(len = 30, n = 2, targets = 9): { seq: string[]; isTarget: boolean[] } {
  const tIdx = new Set(sample(range(len - n).map((i) => i + n), targets));
  const seq: string[] = [];
  const isTarget: boolean[] = [];
  for (let i = 0; i < len; i++) {
    if (tIdx.has(i)) {
      seq.push(seq[i - n]);
      isTarget.push(true);
    } else {
      const avoid = i >= n ? seq[i - n] : null;
      let l = pick(NBACK_LETTERS);
      while (l === avoid) l = pick(NBACK_LETTERS);
      seq.push(l);
      isTarget.push(false);
    }
  }
  return { seq, isTarget };
}
