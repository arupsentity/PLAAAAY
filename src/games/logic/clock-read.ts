export interface ClockQuestion {
  h: number; // 1–12
  m: number; // 0–59
  answer: string;
  options: string[]; // 4 distinct, includes answer
  level: number;
}

type Rnd = () => number;
const ri = (rnd: Rnd, lo: number, hi: number) => Math.floor(rnd() * (hi - lo + 1)) + lo;

/** Minute step for each level: whole hours, quarter hours, five minutes, one minute. */
export const STEPS = [60, 15, 5, 1] as const;

export const levelFor = (correct: number): number => (correct < 4 ? 0 : correct < 8 ? 1 : correct < 13 ? 2 : 3);

export const fmt = (h: number, m: number): string => `${h}:${String(m).padStart(2, '0')}`;

const wrapH = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;

/** Candidate wrong readings that a person could plausibly make. */
export function distractorCandidates(h: number, m: number, step: number): string[] {
  const c: string[] = [];
  // Hands swapped: read the minute hand as the hour and vice versa.
  const swappedH = wrapH(Math.round(m / 5) || 12);
  const swappedM = (h % 12) * 5;
  c.push(fmt(swappedH, swappedM));
  // Off by one hour (common when the hour hand is past halfway).
  c.push(fmt(wrapH(h + 1), m));
  c.push(fmt(wrapH(h - 1), m));
  // Minute hand mirrored left–right.
  c.push(fmt(h, (60 - m) % 60));
  // Nearby minutes at the current precision (or 5 min at the hour level).
  const d = step === 60 ? 30 : step;
  c.push(fmt(h, (m + d) % 60));
  c.push(fmt(h, (m - d + 60) % 60));
  if (step === 1) {
    c.push(fmt(h, (m + 5) % 60));
    c.push(fmt(h, (m + 55) % 60));
  }
  // Opposite hour.
  c.push(fmt(wrapH(h + 6), m));
  return c;
}

export function makeQuestion(level: number, rnd: Rnd = Math.random): ClockQuestion {
  const step = STEPS[Math.max(0, Math.min(3, level))];
  const h = ri(rnd, 1, 12);
  const m = step === 60 ? 0 : ri(rnd, 0, 60 / step - 1) * step;
  const answer = fmt(h, m);
  const pool = [...new Set(distractorCandidates(h, m, step))].filter((s) => s !== answer);
  // Shuffle pool, but keep the swapped-hands reading near the front when it exists.
  const [first, ...rest] = pool;
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const chosen: string[] = [];
  const firstIsSwap = first === fmt(wrapH(Math.round(m / 5) || 12), (h % 12) * 5);
  if (first && firstIsSwap && rnd() < 0.7) chosen.push(first);
  for (const s of [...rest, first]) {
    if (chosen.length >= 3) break;
    if (s && !chosen.includes(s)) chosen.push(s);
  }
  // Safety net: fill with random readings at the same precision.
  while (chosen.length < 3) {
    const s = fmt(ri(rnd, 1, 12), step === 60 ? 0 : ri(rnd, 0, 60 / step - 1) * step);
    if (s !== answer && !chosen.includes(s)) chosen.push(s);
  }
  const options = [answer, ...chosen];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { h, m, answer, options, level };
}
