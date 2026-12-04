import { CATEGORIES } from '../data/categories';
import { pick, randInt, shuffle } from '../kit/rng';

export const SIZE = 8;
export const WORD_COUNT = 6;

export const DIRS: [number, number][] = [
  [0, 1], [1, 0], [1, 1], [-1, 1],
  [0, -1], [-1, 0], [-1, -1], [1, -1],
];

export interface Placement {
  word: string;
  r: number;
  c: number;
  dr: number;
  dc: number;
}

export interface WordSearch {
  category: string;
  grid: string[]; // SIZE*SIZE letters, row-major
  placements: Placement[];
}

const inside = (r: number, c: number) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;

/** Number of times `word` can be read in the grid in any of the 8 directions. */
export function countOccurrences(grid: string[], word: string): number {
  let n = 0;
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      for (const [dr, dc] of DIRS) {
        let k = 0;
        while (k < word.length) {
          const rr = r + dr * k;
          const cc = c + dc * k;
          if (!inside(rr, cc) || grid[rr * SIZE + cc] !== word[k]) break;
          k++;
        }
        if (k === word.length) n++;
      }
  return n;
}

const isPalindrome = (w: string) => w === w.split('').reverse().join('');

/** Pick 6 words from one category that fit, are not palindromes and do not contain one another. */
function chooseWords(words: string[]): string[] | null {
  const ok = words.filter((w) => /^[a-z]{3,8}$/.test(w) && !isPalindrome(w));
  for (let t = 0; t < 30; t++) {
    const chosen: string[] = [];
    for (const w of shuffle(ok)) {
      if (chosen.some((x) => x.includes(w) || w.includes(x))) continue;
      chosen.push(w);
      if (chosen.length === WORD_COUNT) return chosen.sort((a, b) => b.length - a.length);
    }
  }
  return null;
}

function tryPlace(words: string[]): { grid: (string | null)[]; placements: Placement[] } | null {
  const grid: (string | null)[] = new Array(SIZE * SIZE).fill(null);
  const placements: Placement[] = [];
  for (const word of words) {
    let placed = false;
    for (let t = 0; t < 200 && !placed; t++) {
      const [dr, dc] = pick(DIRS);
      const r = randInt(0, SIZE - 1);
      const c = randInt(0, SIZE - 1);
      const er = r + dr * (word.length - 1);
      const ec = c + dc * (word.length - 1);
      if (!inside(er, ec)) continue;
      let fits = true;
      for (let k = 0; k < word.length && fits; k++) {
        const cell = grid[(r + dr * k) * SIZE + (c + dc * k)];
        if (cell !== null && cell !== word[k]) fits = false;
      }
      if (!fits) continue;
      for (let k = 0; k < word.length; k++) grid[(r + dr * k) * SIZE + (c + dc * k)] = word[k];
      placements.push({ word, r, c, dr, dc });
      placed = true;
    }
    if (!placed) return null;
  }
  return { grid, placements };
}

const FILL = 'aaabcdeeeefghiiijklmnnooopqrrssstttuuvwxyz';

/** Build a puzzle where each of the 6 words appears exactly once. */
export function makeWordSearch(): WordSearch {
  const cats = CATEGORIES.filter((c) => c.words.filter((w) => w.length <= SIZE).length >= 10);
  for (let attempt = 0; attempt < 500; attempt++) {
    const cat = pick(cats);
    const words = chooseWords(cat.words);
    if (!words) continue;
    const placed = tryPlace(words);
    if (!placed) continue;
    for (let f = 0; f < 10; f++) {
      const grid = placed.grid.map((ch) => ch ?? FILL[randInt(0, FILL.length - 1)]);
      if (words.every((w) => countOccurrences(grid, w) === 1)) return { category: cat.name, grid, placements: placed.placements };
    }
  }
  throw new Error('Could not build word search');
}

/** Cells covered by a placement, start to end. */
export const cellsOf = (p: Placement): number[] => Array.from({ length: p.word.length }, (_, k) => (p.r + p.dr * k) * SIZE + (p.c + p.dc * k));

/** Cells on the straight line from a to b, or null if a and b are not in a row, column or diagonal. */
export function lineCells(a: number, b: number): number[] | null {
  const r1 = Math.floor(a / SIZE), c1 = a % SIZE, r2 = Math.floor(b / SIZE), c2 = b % SIZE;
  const dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1);
  const len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return null;
  return Array.from({ length: len + 1 }, (_, k) => (r1 + dr * k) * SIZE + (c1 + dc * k));
}

/** The placement matching a selection from a to b (either direction), if any. */
export function matchSelection(ws: WordSearch, a: number, b: number): Placement | null {
  for (const p of ws.placements) {
    const cells = cellsOf(p);
    const s = cells[0], e = cells[cells.length - 1];
    if ((s === a && e === b) || (s === b && e === a)) return p;
  }
  return null;
}

