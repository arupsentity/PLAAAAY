export const TRIALS = 40;
export const GO_COUNT = 28;
export const WINDOW_MS = 800;
export const CORRECT_POINTS = 100;

export type Outcome = 'hit' | 'miss' | 'false-alarm' | 'rejection';

/** Pre-shuffled trial list: true = go (green circle), false = no-go (red square). */
export function makeTrials(rnd: () => number = Math.random): boolean[] {
  const a = Array.from({ length: TRIALS }, (_, i) => i < GO_COUNT);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function outcomeOf(isGo: boolean, tapped: boolean): Outcome {
  if (isGo) return tapped ? 'hit' : 'miss';
  return tapped ? 'false-alarm' : 'rejection';
}

/** Speed bonus for a correct tap: (600 − RT) / 5, floored at 0. 0 ms → 120, 300 ms → 60, 600 ms+ → 0. */
export function speedBonus(rt: number): number {
  return Math.max(0, Math.round((600 - rt) / 5));
}

export function trialPoints(outcome: Outcome, rt: number | null): number {
  if (outcome === 'hit') return CORRECT_POINTS + speedBonus(rt ?? WINDOW_MS);
  if (outcome === 'rejection') return CORRECT_POINTS;
  return 0;
}
