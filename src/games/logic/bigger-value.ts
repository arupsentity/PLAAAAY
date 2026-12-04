import { pick, randInt } from '../kit/rng';

/** An expression with an exact rational value num/den (den > 0). */
export interface Expr {
  text?: string;
  frac?: [number, number];
  num: number;
  den: number;
}

const whole = (text: string, v: number): Expr => ({ text, num: v, den: 1 });

const sum = (lo: number, hi: number) => {
  const a = randInt(lo, hi);
  const b = randInt(lo, hi);
  return whole(`${a} + ${b}`, a + b);
};
const diff = (lo: number, hi: number) => {
  const a = randInt(lo, hi);
  const b = randInt(1, a - 1);
  return whole(`${a} − ${b}`, a - b);
};
const prod = (hi: number) => {
  const a = randInt(2, hi);
  const b = randInt(2, hi);
  return whole(`${a} × ${b}`, a * b);
};
const quot = () => {
  const b = randInt(2, 9);
  const q = randInt(2, 12);
  return whole(`${b * q} ÷ ${b}`, q);
};
const percent = () => {
  const p = pick([10, 20, 25, 50, 75, 5, 15, 30, 40, 60]);
  // choose n so that p% of n is a whole number
  const step = p % 25 === 0 ? 4 : p % 10 === 0 ? 10 : 20;
  const n = step * randInt(1, Math.floor(200 / step));
  return whole(`${p}% of ${n}`, (p * n) / 100);
};
const fraction = (maxDen: number): Expr => {
  const d = randInt(2, maxDen);
  const n = randInt(1, d - 1);
  return { frac: [n, d], num: n, den: d };
};

export const cmp = (a: Expr, b: Expr): number => a.num * b.den - b.num * a.den;
export const valueOf = (e: Expr): number => e.num / e.den;

/** A pair of expressions with different values. Gets closer and more varied as the level rises. */
export function makePair(level: number): [Expr, Expr] {
  for (;;) {
    let a: Expr;
    let b: Expr;
    if (level >= 3 && Math.random() < 0.3) {
      a = fraction(level >= 6 ? 12 : 9);
      b = fraction(level >= 6 ? 12 : 9);
    } else {
      const gens: (() => Expr)[] =
        level < 1
          ? [() => sum(1, 12)]
          : level < 3
            ? [() => sum(5, 30), () => diff(10, 40), () => prod(9)]
            : [() => sum(10, 60), () => diff(20, 90), () => prod(12), () => quot(), () => percent()];
      a = pick(gens)();
      b = pick(gens)();
    }
    const c = cmp(a, b);
    if (c === 0) continue;
    if (a.text && a.text === b.text) continue;
    // Closeness requirement grows with level (relative gap must be small enough to make it interesting).
    const va = valueOf(a);
    const vb = valueOf(b);
    const rel = Math.abs(va - vb) / Math.max(va, vb);
    const maxRel = level < 2 ? 0.6 : level < 5 ? 0.3 : 0.15;
    if (rel > maxRel) continue;
    return [a, b];
  }
}
