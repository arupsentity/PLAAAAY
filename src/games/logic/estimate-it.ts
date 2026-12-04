import { pick, randInt, sample, shuffle } from '../kit/rng';

export interface EstimateQ {
  text: string;
  exact: number;
  options: number[];
  answer: number;
}

/** Round to two significant figures. */
export function roundNice(x: number): number {
  if (x <= 0) return 0;
  const mag = 10 ** (Math.floor(Math.log10(x)) - 1);
  return Math.round(x / mag) * mag;
}

function calc(round: number): { text: string; exact: number } {
  const kinds = round < 4 ? ['mul1', 'add'] : round < 9 ? ['mul1', 'mul2', 'div', 'add'] : ['mul2', 'div', 'div2', 'mul3'];
  switch (pick(kinds)) {
    case 'mul1': {
      const a = randInt(21, 98);
      const b = randInt(3, 9);
      return { text: `${a} × ${b}`, exact: a * b };
    }
    case 'mul2': {
      const a = randInt(12, 98);
      const b = randInt(11, 49);
      return { text: `${a} × ${b}`, exact: a * b };
    }
    case 'mul3': {
      const a = randInt(101, 899);
      const b = randInt(12, 39);
      return { text: `${a} × ${b}`, exact: a * b };
    }
    case 'div': {
      const a = randInt(150, 999);
      const b = randInt(3, 9);
      return { text: `${a} ÷ ${b}`, exact: a / b };
    }
    case 'div2': {
      const a = randInt(1000, 9999);
      const b = randInt(11, 49);
      return { text: `${a} ÷ ${b}`, exact: a / b };
    }
    default: {
      const a = randInt(120, 899);
      const b = randInt(120, 899);
      return { text: `${a} + ${b}`, exact: a + b };
    }
  }
}

const FACTORS = [0.4, 0.5, 0.6, 1.6, 2, 2.5, 0.7, 1.4];

/** Four rounded estimates; exactly one is clearly the closest to the true value. */
export function makeEstimateQ(round: number): EstimateQ {
  for (;;) {
    const { text, exact } = calc(round);
    const answer = roundNice(exact);
    if (answer <= 0) continue;
    const others = sample(FACTORS, 3).map((f) => roundNice(exact * f));
    const options = [answer, ...others];
    if (new Set(options).size !== 4) continue;
    // Any two options must differ by at least 25%.
    const sorted = options.slice().sort((x, y) => x - y);
    if (sorted.some((v, i) => i > 0 && v / sorted[i - 1] < 1.25)) continue;
    const dist = options.map((o) => Math.abs(o - exact));
    const best = Math.min(...dist);
    if (dist[0] !== best) continue;
    if (dist.slice(1).some((d) => d < best * 3 || d < exact * 0.2)) continue;
    return { text, exact, options: shuffle(options), answer };
  }
}
