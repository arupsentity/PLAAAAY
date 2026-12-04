import { range, sample } from '../kit/rng';

/** Toggle cell i and its orthogonal neighbours. */
export function press(b: boolean[], i: number, n = 5): boolean[] {
  const out = b.slice();
  const r = Math.floor(i / n);
  const c = i % n;
  const flip = (rr: number, cc: number) => {
    if (rr >= 0 && rr < n && cc >= 0 && cc < n) out[rr * n + cc] = !out[rr * n + cc];
  };
  flip(r, c);
  flip(r - 1, c);
  flip(r + 1, c);
  flip(r, c - 1);
  flip(r, c + 1);
  return out;
}

export const allOff = (b: boolean[]): boolean => b.every((x) => !x);

/** Generate a puzzle by pressing `presses` distinct random cells from all-off (always solvable). */
export function generate(presses: number, n = 5): { board: boolean[]; solution: number[] } {
  for (;;) {
    const cells = sample(range(n * n), presses);
    let b: boolean[] = Array(n * n).fill(false);
    for (const c of cells) b = press(b, c, n);
    if (!allOff(b)) return { board: b, solution: cells };
  }
}
