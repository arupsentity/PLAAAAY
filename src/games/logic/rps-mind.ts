/** 0 = rock, 1 = paper, 2 = scissors. b beats a when b === (a + 1) % 3. */
export type Move = 0 | 1 | 2;
export const beats = (m: Move): Move => ((m + 1) % 3) as Move;
/** 1 = a wins, -1 = b wins, 0 = draw */
export function outcome(a: Move, b: Move): 1 | -1 | 0 {
  if (a === b) return 0;
  return beats(b) === a ? 1 : -1;
}

/**
 * Predict the player's next move from their history using order-2 then order-1 Markov counts,
 * falling back to overall frequency. Returns null when there is no data.
 */
export function predict(history: Move[]): Move | null {
  if (!history.length) return null;
  const tryOrder = (k: number): Move | null => {
    if (history.length <= k) return null;
    const ctx = history.slice(-k).join('');
    const counts = [0, 0, 0];
    for (let i = k; i < history.length; i++) {
      if (history.slice(i - k, i).join('') === ctx) counts[history[i]] += 1 + i / history.length; // recent weighs more
    }
    const total = counts[0] + counts[1] + counts[2];
    if (total < 1) return null;
    let best = 0;
    for (let m = 1; m < 3; m++) if (counts[m] > counts[best]) best = m;
    return best as Move;
  };
  const p = tryOrder(2) ?? tryOrder(1);
  if (p !== null) return p;
  const f = [0, 0, 0];
  for (const m of history) f[m]++;
  let best = 0;
  for (let m = 1; m < 3; m++) if (f[m] > f[best]) best = m;
  return best as Move;
}

export function computerMove(history: Move[], randomness = 0.3): Move {
  const p = predict(history);
  if (p === null || Math.random() < randomness) return Math.floor(Math.random() * 3) as Move;
  return beats(p);
}
