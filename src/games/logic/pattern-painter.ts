/** Pattern Painter level plan and pattern generator. */
export interface Level { size: number; colours: number; seconds: number }

export const LEVELS: Level[] = [
  { size: 3, colours: 2, seconds: 20 },
  { size: 3, colours: 3, seconds: 20 },
  { size: 4, colours: 3, seconds: 30 },
  { size: 4, colours: 3, seconds: 28 },
  { size: 5, colours: 4, seconds: 45 },
  { size: 5, colours: 4, seconds: 42 },
  { size: 6, colours: 4, seconds: 60 },
  { size: 6, colours: 5, seconds: 60 },
];

/** Random pattern using every colour at least once, with some symmetric structure for readability. */
export function makePattern(size: number, colours: number): number[] {
  for (;;) {
    const p: number[] = Array(size * size).fill(0);
    const mirror = Math.random() < 0.6;
    for (let r = 0; r < size; r++)
      for (let c = 0; c < size; c++) {
        const cc = mirror && c >= Math.ceil(size / 2) ? size - 1 - c : c;
        p[r * size + c] = cc === c ? Math.floor(Math.random() * colours) : p[r * size + cc];
      }
    const used = new Set(p);
    if (used.size === colours) return p;
  }
}

export function accuracy(target: number[], painted: (number | null)[]): number {
  let ok = 0;
  for (let i = 0; i < target.length; i++) if (painted[i] === target[i]) ok++;
  return Math.round((ok / target.length) * 100);
}
