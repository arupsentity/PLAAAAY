import { pick, randInt, shuffle } from '../kit/rng';

export type Op = '+' | '−' | '×' | '÷';
export const OPS: Op[] = ['+', '−', '×', '÷'];

/** Result of a op b, or null if not allowed (non-positive subtraction, inexact or trivial division). */
export function applyOp(a: number, op: Op, b: number): number | null {
  switch (op) {
    case '+':
      return a + b;
    case '−':
      return a - b > 0 ? a - b : null;
    case '×':
      return a * b;
    case '÷':
      return b !== 0 && a % b === 0 ? a / b : null;
  }
}

export interface TargetPuzzle {
  numbers: number[];
  target: number;
  solution: string[];
}

/** Builds a puzzle by actually combining the four numbers, so a solution always exists. */
export function makeTargetPuzzle(level: number): TargetPuzzle {
  const hiNum = level < 2 ? 9 : level < 4 ? 10 : 12;
  const ops: Op[] = level < 1 ? ['+', '−', '×'] : OPS;
  const maxTarget = level < 2 ? 50 : level < 4 ? 100 : 150;
  for (;;) {
    const numbers = [randInt(1, hiNum), randInt(1, hiNum), randInt(2, hiNum), randInt(2, hiNum)];
    let pool = numbers.slice();
    const steps: string[] = [];
    let ok = true;
    while (pool.length > 1) {
      const [i, j] = shuffle(pool.map((_, k) => k)).slice(0, 2);
      const op = pick(ops);
      let x = pool[i];
      let y = pool[j];
      if ((op === '−' || op === '÷') && y > x) [x, y] = [y, x];
      if (op === '÷' && y === 1) {
        ok = false;
        break;
      }
      const r = applyOp(x, op, y);
      if (r === null) {
        ok = false;
        break;
      }
      steps.push(`${x} ${op} ${y} = ${r}`);
      pool = pool.filter((_, k) => k !== i && k !== j);
      pool.push(r);
    }
    if (!ok) continue;
    const target = pool[0];
    if (target < 10 || target > maxTarget || numbers.includes(target)) continue;
    if (level >= 1 && !steps.some((s) => s.includes('×') || s.includes('÷'))) continue;
    return { numbers: shuffle(numbers), target, solution: steps };
  }
}
