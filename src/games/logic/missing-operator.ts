import { pick, randInt } from '../kit/rng';

export type MOp = '+' | '−' | '×' | '÷';
export const MOPS: MOp[] = ['+', '−', '×', '÷'];

type Frac = [number, number]; // numerator, denominator (den > 0)

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const norm = ([n, d]: Frac): Frac => {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};
function fop([an, ad]: Frac, op: MOp, [bn, bd]: Frac): Frac | null {
  switch (op) {
    case '+':
      return norm([an * bd + bn * ad, ad * bd]);
    case '−':
      return norm([an * bd - bn * ad, ad * bd]);
    case '×':
      return norm([an * bn, ad * bd]);
    case '÷':
      return bn === 0 ? null : norm([an * bd, ad * bn]);
  }
}

/** Exact evaluation with standard precedence (× ÷ before + −, left to right). */
export function evaluate(nums: number[], ops: MOp[]): Frac | null {
  const vals: Frac[] = [[nums[0], 1]];
  const pend: MOp[] = [];
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const v: Frac = [nums[i + 1], 1];
    if (op === '×' || op === '÷') {
      const r = fop(vals[vals.length - 1], op, v);
      if (!r) return null;
      vals[vals.length - 1] = r;
    } else {
      pend.push(op);
      vals.push(v);
    }
  }
  let acc: Frac | null = vals[0];
  for (let i = 0; i < pend.length; i++) {
    acc = fop(acc, pend[i], vals[i + 1]);
    if (!acc) return null;
  }
  return acc;
}

export interface MissingQ {
  nums: number[];
  result: number;
  answer: MOp[];
}

function allCombos(n: number): MOp[][] {
  if (n === 0) return [[]];
  return allCombos(n - 1).flatMap((c) => MOPS.map((o) => [...c, o]));
}

/** Number of operator choices that make the equation true. */
export function countSolutions(nums: number[], result: number): number {
  return allCombos(nums.length - 1).filter((ops) => {
    const v = evaluate(nums, ops);
    return v !== null && v[1] === 1 && v[0] === result;
  }).length;
}

/** Every intermediate × / ÷ step is a whole number and the result is a non-negative integer. */
function cleanly(nums: number[], ops: MOp[]): boolean {
  let cur = nums[0];
  for (let i = 0; i < ops.length; i++) {
    if (ops[i] === '÷') {
      const left = i > 0 && (ops[i - 1] === '×' || ops[i - 1] === '÷') ? cur : nums[i];
      if (left % nums[i + 1] !== 0) return false;
      cur = left / nums[i + 1];
    } else if (ops[i] === '×') {
      const left = i > 0 && (ops[i - 1] === '×' || ops[i - 1] === '÷') ? cur : nums[i];
      cur = left * nums[i + 1];
    } else cur = nums[i + 1];
  }
  const v = evaluate(nums, ops);
  return v !== null && v[1] === 1 && v[0] >= 0;
}

export function makeMissingQ(level: number): MissingQ {
  const two = level >= 6 && Math.random() < Math.min(0.85, 0.35 + (level - 6) * 0.08);
  const hi = level < 3 ? 10 : 12;
  for (;;) {
    const len = two ? 3 : 2;
    const nums = Array.from({ length: len }, () => randInt(2, hi));
    const ops = Array.from({ length: len - 1 }, () => pick(MOPS));
    // Make divisions exact by adjusting the dividend.
    for (let i = 0; i < ops.length; i++) {
      if (ops[i] === '÷' && (i === 0 || ops[i - 1] === '+' || ops[i - 1] === '−')) nums[i] = nums[i + 1] * randInt(2, 9);
    }
    if (!cleanly(nums, ops)) continue;
    const v = evaluate(nums, ops);
    if (!v || v[1] !== 1) continue;
    const result = v[0];
    if (result < 0 || result > 150) continue;
    if (countSolutions(nums, result) !== 1) continue;
    return { nums, result, answer: ops };
  }
}

export function checkOps(q: MissingQ, ops: MOp[]): boolean {
  const v = evaluate(q.nums, ops);
  return v !== null && v[1] === 1 && v[0] === q.result;
}
