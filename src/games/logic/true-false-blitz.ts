export type Op = '+' | '−' | '×' | '÷';

export interface Statement {
  a: number;
  b: number;
  op: Op;
  correct: number;
  shown: number;
  truth: boolean;
  text: string;
}

type Rnd = () => number;
const ri = (rnd: Rnd, lo: number, hi: number) => Math.floor(rnd() * (hi - lo + 1)) + lo;
const pickR = <T>(rnd: Rnd, arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)];

/** Difficulty level from the number of correct answers so far (0–3). */
export const levelFor = (correct: number): number => Math.min(3, Math.floor(correct / 6));

export function compute(a: number, op: Op, b: number): number {
  switch (op) {
    case '+':
      return a + b;
    case '−':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return a / b;
  }
}

/** Plausible wrong answers near the correct one. Never equal to it, never negative. */
export function nearMisses(a: number, op: Op, b: number): number[] {
  const c = compute(a, op, b);
  const out = new Set<number>();
  const add = (v: number) => {
    if (Number.isInteger(v) && v >= 0 && v !== c) out.add(v);
  };
  add(c + 1);
  add(c - 1);
  add(c + 2);
  add(c - 2);
  if (op === '×') {
    add(c + a);
    add(c - a);
    add(c + b);
    add(c - b);
  }
  if (op === '+' || op === '−') {
    if (c >= 10) {
      add(c + 10);
      add(c - 10);
    }
  }
  // Swapped digits, e.g. 56 ↔ 65.
  if (c >= 10 && c < 100) {
    const sw = (c % 10) * 10 + Math.floor(c / 10);
    if (sw >= 10) add(sw);
  }
  return [...out];
}

function operands(level: number, rnd: Rnd): { a: number; op: Op; b: number } {
  const ops: Op[] = level === 0 ? ['+', '−'] : level === 1 ? ['+', '−', '×'] : ['+', '−', '×', '÷'];
  const op = pickR(rnd, ops);
  if (op === '+') {
    const hi = [9, 20, 50, 99][level];
    return { a: ri(rnd, 1, hi), op, b: ri(rnd, 1, hi) };
  }
  if (op === '−') {
    const hi = [12, 20, 60, 99][level];
    const a = ri(rnd, 2, hi);
    return { a, op, b: ri(rnd, 1, a - 1) };
  }
  if (op === '×') {
    const hi = level <= 1 ? 9 : 12;
    return { a: ri(rnd, 2, hi), op, b: ri(rnd, 2, hi) };
  }
  const b = ri(rnd, 2, level === 2 ? 9 : 12);
  const q = ri(rnd, 2, level === 2 ? 9 : 12);
  return { a: b * q, op, b };
}

export function makeStatement(level: number, rnd: Rnd = Math.random): Statement {
  const { a, op, b } = operands(level, rnd);
  const correct = compute(a, op, b);
  const truth = rnd() < 0.5;
  const shown = truth ? correct : pickR(rnd, nearMisses(a, op, b));
  return { a, b, op, correct, shown, truth, text: `${a} ${op} ${b} = ${shown}` };
}

/** Points for a correct answer given the streak length including this answer. */
export const pointsFor = (streak: number): number => 10 + Math.min(10, 2 * (streak - 1));
