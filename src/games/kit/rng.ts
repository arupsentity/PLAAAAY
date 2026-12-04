/** Random helpers. Games run client-side only after the player presses Play, so Math.random is fine. */
export const randInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min; // inclusive
export const rand = (min: number, max: number): number => Math.random() * (max - min) + min;
export const chance = (p: number): boolean => Math.random() < p;
export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** n distinct items */
export function sample<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
