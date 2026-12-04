import { pick, rand, randInt, range, sample, shuffle } from '../kit/rng';

export const GRID = 4;
export const PIC = 400; // picture is PIC x PIC units; each tile is PIC / GRID

export type Shape = { kind: 'circle' | 'square' | 'tri' | 'diamond'; x: number; y: number; s: number; rot: number; fill: string };
export type Picture = {
  from: string;
  to: string;
  dir: [number, number, number, number];
  sun: { x: number; y: number; r: number; fill: string; ring: string };
  wave: { y: number; amp: number; phase: number; colour: string };
  shapes: Shape[];
};

const COLS = ['#FF5A47', '#FFC233', '#1FC995', '#7A5CFF', '#3DA5FF', '#FF73B9', '#FF8A2B', '#8BD13A', '#18B6C9'];
const DARKS = ['#17133A', '#2B2650', '#3B2F7A'];

/** A random, colourful picture with features that span several tiles (gradient, rings, wave, scattered shapes). */
export function makePicture(): Picture {
  const [from, to, sunCol, waveCol] = sample(COLS, 4);
  const dirs: [number, number, number, number][] = [
    [0, 0, 1, 1],
    [1, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 1, 0, 0],
  ];
  // Shapes scattered on a jittered 3x3 lattice so every area has something distinctive.
  const cells = sample(range(9), 7);
  const kinds: Shape['kind'][] = ['circle', 'square', 'tri', 'diamond'];
  const shapes = cells.map((k, i) => ({
    kind: kinds[i % kinds.length],
    x: (k % 3) * 133 + 66 + rand(-30, 30),
    y: Math.floor(k / 3) * 133 + 66 + rand(-30, 30),
    s: rand(30, 52),
    rot: randInt(0, 89),
    fill: i % 3 === 2 ? pick(DARKS) : pick(COLS.filter((c) => c !== from && c !== to)),
  }));
  return {
    from,
    to,
    dir: pick(dirs),
    sun: { x: rand(110, 290), y: rand(110, 290), r: rand(120, 160), fill: sunCol, ring: '#FFFFFF' },
    wave: { y: rand(120, 280), amp: rand(30, 60), phase: rand(0, Math.PI * 2), colour: waveCol },
    shapes,
  };
}

/** perm[pos] = tile shown at pos. At most one tile starts in place; never already solved. */
export function shuffledPerm(n = GRID * GRID): number[] {
  for (;;) {
    const p = shuffle(range(n));
    const fixed = p.filter((v, i) => v === i).length;
    if (fixed <= 1) return p;
  }
}

export const solvedCount = (p: number[]): number => p.filter((v, i) => v === i).length;
