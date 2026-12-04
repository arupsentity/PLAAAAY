import { pick, randInt } from '../kit/rng';

export const nimSum = (heaps: number[]): number => heaps.reduce((a, b) => a ^ b, 0);

/** Optimal move if one exists (nim-sum != 0); otherwise null. */
export function optimalMove(heaps: number[]): { heap: number; take: number } | null {
  const x = nimSum(heaps);
  if (x === 0) return null;
  for (let i = 0; i < heaps.length; i++) {
    const target = heaps[i] ^ x;
    if (target < heaps[i]) return { heap: i, take: heaps[i] - target };
  }
  return null;
}

export function randomMove(heaps: number[]): { heap: number; take: number } {
  const nonEmpty = heaps.map((h, i) => (h > 0 ? i : -1)).filter((i) => i >= 0);
  const heap = pick(nonEmpty);
  return { heap, take: randInt(1, Math.min(heaps[heap], 3)) };
}

/** Computer move: optimal unless it "slips" (probability) or is in a losing position. */
export function computerMove(heaps: number[], slip: number): { heap: number; take: number } {
  const opt = optimalMove(heaps);
  if (opt && Math.random() >= slip) return opt;
  if (opt) {
    // slip: pick a random move that is NOT the winning one, if any exists
    for (let k = 0; k < 20; k++) {
      const m = randomMove(heaps);
      const after = heaps.slice();
      after[m.heap] -= m.take;
      if (nimSum(after) !== 0) return m;
    }
    return opt;
  }
  // Losing position: take 1 from the largest heap to prolong the game.
  let big = 0;
  heaps.forEach((h, i) => {
    if (h > heaps[big]) big = i;
  });
  return { heap: big, take: 1 };
}

/** 3–4 heaps of 1–7 sticks with a non-zero nim-sum, so whoever moves first can force a win. */
export function newHeaps(count: number): number[] {
  for (;;) {
    const h = Array.from({ length: count }, () => randInt(1, 7));
    if (nimSum(h) !== 0 && h.reduce((a, b) => a + b, 0) >= 8) return h;
  }
}
