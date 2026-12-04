import { pick } from '../kit/rng';

/**
 * 4x4 boxes (5x5 dots). Lines 0..19 are horizontal (r 0..4, c 0..3 → r*4+c),
 * lines 20..39 are vertical (r 0..3, c 0..4 → 20 + r*5+c). Box (r, c) → r*4+c.
 */
export const B = 4;
export const H_COUNT = (B + 1) * B;
export const LINE_COUNT = 2 * (B + 1) * B;

export const hLine = (r: number, c: number): number => r * B + c;
export const vLine = (r: number, c: number): number => H_COUNT + r * (B + 1) + c;

export function boxSides(box: number): number[] {
  const r = Math.floor(box / B);
  const c = box % B;
  return [hLine(r, c), hLine(r + 1, c), vLine(r, c), vLine(r, c + 1)];
}

export function boxesOfLine(line: number): number[] {
  if (line < H_COUNT) {
    const r = Math.floor(line / B);
    const c = line % B;
    const out: number[] = [];
    if (r > 0) out.push((r - 1) * B + c);
    if (r < B) out.push(r * B + c);
    return out;
  }
  const k = line - H_COUNT;
  const r = Math.floor(k / (B + 1));
  const c = k % (B + 1);
  const out: number[] = [];
  if (c > 0) out.push(r * B + c - 1);
  if (c < B) out.push(r * B + c);
  return out;
}

export const sidesDrawn = (lines: boolean[], box: number): number => boxSides(box).filter((l) => lines[l]).length;

/** Draw a line; returns the boxes it completed. */
export function draw(lines: boolean[], line: number): { lines: boolean[]; completed: number[] } {
  const out = lines.slice();
  out[line] = true;
  const completed = boxesOfLine(line).filter((b) => sidesDrawn(out, b) === 4);
  return { lines: out, completed };
}

const free = (lines: boolean[]) => lines.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);

/** How many boxes the opponent could take in a row after this position (greedy chain count). */
function giveaway(lines: boolean[]): number {
  let cur = lines;
  let taken = 0;
  for (;;) {
    const grab = free(cur).find((l) => boxesOfLine(l).some((b) => sidesDrawn(cur, b) === 3));
    if (grab === undefined) return taken;
    const res = draw(cur, grab);
    taken += res.completed.length;
    cur = res.lines;
  }
}

export function chooseLine(lines: boolean[]): number {
  const options = free(lines);
  // 1. Complete a box if possible.
  const completing = options.filter((l) => boxesOfLine(l).some((b) => sidesDrawn(lines, b) === 3));
  if (completing.length) return pick(completing);
  // 2. Safe lines: do not create a box with three sides.
  const safe = options.filter((l) => boxesOfLine(l).every((b) => sidesDrawn(lines, b) < 2));
  if (safe.length) return pick(safe);
  // 3. Give away as little as possible.
  let best: number[] = [];
  let bestCost = Infinity;
  for (const l of options) {
    const cost = giveaway(draw(lines, l).lines);
    if (cost < bestCost) {
      bestCost = cost;
      best = [l];
    } else if (cost === bestCost) best.push(l);
  }
  return pick(best);
}
