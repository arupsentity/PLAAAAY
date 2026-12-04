export type CatId =
  | 'ones' | 'twos' | 'threes' | 'fours' | 'fives' | 'sixes'
  | 'three' | 'four' | 'full' | 'small' | 'large' | 'five' | 'chance';

export const CATS: { id: CatId; label: string; hint: string; upper: boolean }[] = [
  { id: 'ones', label: 'Ones', hint: 'Sum of 1s', upper: true },
  { id: 'twos', label: 'Twos', hint: 'Sum of 2s', upper: true },
  { id: 'threes', label: 'Threes', hint: 'Sum of 3s', upper: true },
  { id: 'fours', label: 'Fours', hint: 'Sum of 4s', upper: true },
  { id: 'fives', label: 'Fives', hint: 'Sum of 5s', upper: true },
  { id: 'sixes', label: 'Sixes', hint: 'Sum of 6s', upper: true },
  { id: 'three', label: 'Three of a kind', hint: 'Sum of all dice', upper: false },
  { id: 'four', label: 'Four of a kind', hint: 'Sum of all dice', upper: false },
  { id: 'full', label: 'Full house', hint: '3 + 2: 25', upper: false },
  { id: 'small', label: 'Small straight', hint: '4 in a row: 30', upper: false },
  { id: 'large', label: 'Large straight', hint: '5 in a row: 40', upper: false },
  { id: 'five', label: 'Five of a kind', hint: 'All the same: 50', upper: false },
  { id: 'chance', label: 'Chance', hint: 'Sum of all dice', upper: false },
];

export const UPPER_BONUS = 35;
export const UPPER_TARGET = 63;

export function scoreFor(id: CatId, dice: number[]): number {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const d of dice) counts[d]++;
  const sum = dice.reduce((a, b) => a + b, 0);
  const max = Math.max(...counts);
  const has = (seq: number[]) => seq.every((v) => counts[v] > 0);
  switch (id) {
    case 'ones': return counts[1] * 1;
    case 'twos': return counts[2] * 2;
    case 'threes': return counts[3] * 3;
    case 'fours': return counts[4] * 4;
    case 'fives': return counts[5] * 5;
    case 'sixes': return counts[6] * 6;
    case 'three': return max >= 3 ? sum : 0;
    case 'four': return max >= 4 ? sum : 0;
    case 'full': {
      const c = counts.filter((n) => n > 0).sort();
      return c.length === 2 && c[0] === 2 && c[1] === 3 ? 25 : 0;
    }
    case 'small': return has([1, 2, 3, 4]) || has([2, 3, 4, 5]) || has([3, 4, 5, 6]) ? 30 : 0;
    case 'large': return has([1, 2, 3, 4, 5]) || has([2, 3, 4, 5, 6]) ? 40 : 0;
    case 'five': return max === 5 ? 50 : 0;
    case 'chance': return sum;
  }
}

export function totals(scores: Partial<Record<CatId, number>>) {
  let upper = 0;
  let lower = 0;
  for (const c of CATS) {
    const v = scores[c.id];
    if (v === undefined) continue;
    if (c.upper) upper += v;
    else lower += v;
  }
  const bonus = upper >= UPPER_TARGET ? UPPER_BONUS : 0;
  return { upper, lower, bonus, total: upper + lower + bonus };
}
