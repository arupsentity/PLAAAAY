import { pick, randInt } from '../kit/rng';

export interface SumProblem {
  text: string;
  answer: number;
}

const add = (a: number, b: number): SumProblem => ({ text: `${a} + ${b}`, answer: a + b });
const sub = (a: number, b: number): SumProblem => (a >= b ? { text: `${a} − ${b}`, answer: a - b } : { text: `${b} − ${a}`, answer: b - a });
const mul = (a: number, b: number): SumProblem => ({ text: `${a} × ${b}`, answer: a * b });
const div = (b: number, q: number): SumProblem => ({ text: `${b * q} ÷ ${b}`, answer: q });

/** Difficulty grows with the number of problems already solved. Answers are always positive integers. */
export function makeSumProblem(solved: number): SumProblem {
  if (solved < 4) return add(randInt(1, 9), randInt(1, 9));
  if (solved < 8) {
    return pick([() => add(randInt(4, 15), randInt(3, 9)), () => sub(randInt(10, 19), randInt(2, 9))])();
  }
  if (solved < 12) {
    return pick([() => mul(randInt(2, 9), randInt(2, 9)), () => add(randInt(8, 25), randInt(6, 19)), () => sub(randInt(12, 30), randInt(3, 11))])();
  }
  if (solved < 18) {
    return pick([
      () => add(randInt(12, 59), randInt(11, 39)),
      () => sub(randInt(40, 99), randInt(11, 38)),
      () => mul(randInt(3, 12), randInt(3, 9)),
      () => div(randInt(2, 9), randInt(2, 9)),
    ])();
  }
  return pick([
    () => add(randInt(25, 79), randInt(17, 69)),
    () => sub(randInt(50, 99), randInt(13, 49)),
    () => mul(randInt(12, 25), randInt(2, 9)),
    () => div(randInt(3, 12), randInt(3, 12)),
  ])();
}
