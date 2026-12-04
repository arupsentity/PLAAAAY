import { pick, randInt, shuffle } from '../kit/rng';

export interface SeqQ {
  terms: number[]; // 5 shown terms
  answer: number;
  options: number[];
  rule: string;
}

type Gen = () => { terms: number[]; rule: string } | null;

const arith: Gen = () => {
  const d = randInt(2, 9);
  const a = randInt(1, 20);
  return { terms: [0, 1, 2, 3, 4, 5].map((i) => a + i * d), rule: `Add ${d} each time.` };
};
const arithDown: Gen = () => {
  const d = randInt(2, 9);
  const a = randInt(6 * d + 1, 6 * d + 40);
  return { terms: [0, 1, 2, 3, 4, 5].map((i) => a - i * d), rule: `Subtract ${d} each time.` };
};
const geometric: Gen = () => {
  const r = pick([2, 2, 3]);
  const a = r === 2 ? randInt(1, 6) : randInt(1, 3);
  return { terms: [0, 1, 2, 3, 4, 5].map((i) => a * r ** i), rule: `Multiply by ${r} each time.` };
};
const squares: Gen = () => {
  const n = randInt(1, 7);
  return { terms: [0, 1, 2, 3, 4, 5].map((i) => (n + i) ** 2), rule: `Square numbers: ${n}², ${n + 1}², ${n + 2}² and so on.` };
};
const triangular: Gen = () => {
  const n = randInt(1, 5);
  const t = (k: number) => (k * (k + 1)) / 2;
  return { terms: [0, 1, 2, 3, 4, 5].map((i) => t(n + i)), rule: 'Triangular numbers: the gap grows by 1 each time.' };
};
const growingGap: Gen = () => {
  const a = randInt(1, 15);
  const d0 = randInt(1, 5);
  const k = randInt(2, 3);
  const terms = [a];
  for (let i = 0; i < 5; i++) terms.push(terms[i] + d0 + k * i);
  return { terms, rule: `The gap grows by ${k} each time.` };
};
const fib: Gen = () => {
  const a = randInt(1, 5);
  const b = randInt(a, a + 5);
  const terms = [a, b];
  while (terms.length < 6) terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
  return { terms, rule: 'Each term is the sum of the two before it.' };
};
const alternating: Gen = () => {
  const p = randInt(1, 9);
  let q = randInt(1, 9);
  if (q === p) q = p + 1 > 9 ? p - 1 : p + 1;
  const a = randInt(1, 20);
  const terms = [a];
  for (let i = 0; i < 5; i++) terms.push(terms[i] + (i % 2 === 0 ? p : q));
  return { terms, rule: `Add ${p}, then add ${q}, and repeat.` };
};
const doublePlus: Gen = () => {
  const c = randInt(1, 3);
  const a = randInt(1, 4);
  const terms = [a];
  for (let i = 0; i < 5; i++) terms.push(terms[i] * 2 + c);
  return { terms, rule: `Double, then add ${c}.` };
};
const cubes: Gen = () => {
  const n = randInt(1, 3);
  return { terms: [0, 1, 2, 3, 4, 5].map((i) => (n + i) ** 3), rule: `Cube numbers: ${n}³, ${n + 1}³, ${n + 2}³ and so on.` };
};

const TIERS: Gen[][] = [
  [arith, arith, arithDown],
  [arith, arithDown, geometric, squares, alternating],
  [geometric, squares, triangular, fib, alternating, growingGap],
  [fib, growingGap, doublePlus, cubes, alternating, triangular],
];

const diffs = (t: number[]) => t.slice(1).map((v, i) => v - t[i]);

/** Next-term predictions from every rule family that fits the five shown terms. */
export function predictions(t: number[]): number[] {
  const out: number[] = [];
  const d1 = diffs(t);
  const d2 = diffs(d1);
  const d3 = diffs(d2);
  const last = t[t.length - 1];
  if (d1.every((d) => d === d1[0])) out.push(last + d1[0]);
  if (d2.every((d) => d === d2[0])) out.push(last + d1[d1.length - 1] + d2[0]);
  if (d3.every((d) => d === d3[0])) out.push(last + d1[d1.length - 1] + d2[d2.length - 1] + d3[0]);
  if (t.every((v) => v !== 0)) {
    const r = t[1] / t[0];
    if (Number.isInteger(r) && t.every((v, i) => i === 0 || v === t[i - 1] * r)) out.push(last * r);
  }
  if (t.slice(2).every((v, i) => v === t[i] + t[i + 1])) out.push(t[t.length - 2] + last);
  if (d1[0] !== d1[1] && d1.every((d, i) => d === d1[i % 2])) out.push(last + d1[d1.length % 2]);
  // t[i+1] = r * t[i] + c with integer r
  if (t[1] !== t[0]) {
    const r = (t[2] - t[1]) / (t[1] - t[0]);
    if (Number.isInteger(r)) {
      const c = t[1] - r * t[0];
      if (t.every((v, i) => i === 0 || v === r * t[i - 1] + c)) out.push(r * last + c);
    }
  }
  return out;
}

export function makeSeqQ(round: number): SeqQ {
  const tier = TIERS[Math.min(TIERS.length - 1, Math.floor(round / 3))];
  for (;;) {
    const g = pick(tier)();
    if (!g) continue;
    const terms = g.terms.slice(0, 5);
    const answer = g.terms[5];
    const preds = predictions(terms);
    if (preds.length === 0 || preds.some((p) => p !== answer)) continue;
    const d1 = diffs(terms);
    const lastD = d1[d1.length - 1];
    const last = terms[4];
    const cands = shuffle([last + lastD, answer + 1, answer - 1, answer + 2, answer - 2, answer + lastD, answer - lastD, last + d1[d1.length - 2], answer + 10, answer - 10]);
    const naive = last + lastD;
    const wrong: number[] = [];
    if (naive !== answer && naive > 0) wrong.push(naive);
    for (const c of cands) {
      if (wrong.length >= 3) break;
      if (c > 0 && c !== answer && !wrong.includes(c) && !preds.includes(c)) wrong.push(c);
    }
    if (wrong.length < 3) continue;
    return { terms, answer, options: shuffle([answer, ...wrong]), rule: g.rule };
  }
}
