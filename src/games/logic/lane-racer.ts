/** Pure spawn logic for Lane Racer, kept separate so it can be verified. */

export const LANES = 3;
export const CAR_H = 86; // traffic car length (px)
export const PLAYER_H = 86; // player car length (px)
export const LANE_SHIFT_S = 0.12; // seconds for the player to move one lane

/** Which lanes a new traffic row blocks. Always 1 or 2 lanes, never all 3. */
export function makeRow(speed: number, rnd: () => number = Math.random): boolean[] {
  const twoChance = Math.min(0.6, 0.25 + (speed - 280) / 1000);
  const count = rnd() < twoChance ? 2 : 1;
  const blocked = [false, false, false];
  const order = [0, 1, 2];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (let i = 0; i < count; i++) blocked[order[i]] = true;
  return blocked;
}

/**
 * Distance (front-to-front, px) before the next row spawns. The clear stretch between two rows is
 * gap − CAR_H − PLAYER_H, which at the current speed always leaves at least 0.5 s — more than the
 * 2 × LANE_SHIFT_S needed to cross from one edge lane to the other.
 */
export function rowGap(speed: number, rnd: () => number = Math.random): number {
  return CAR_H + PLAYER_H + 30 + speed * (0.5 + rnd() * 0.45);
}

/** Time window (s) the player has to change lanes between two rows spaced `gap` apart. */
export function clearWindow(gap: number, speed: number): number {
  return (gap - CAR_H - PLAYER_H) / speed;
}
