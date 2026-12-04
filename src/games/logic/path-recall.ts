import { shuffle, randInt } from '../kit/rng';

/** Random self-avoiding path of orthogonally adjacent cells on a size x size grid. */
export function makePath(len: number, size = 5): number[] {
  for (;;) {
    const start = randInt(0, size * size - 1);
    const path = [start];
    const seen = new Set(path);
    let budget = 4000;
    const dfs = (): boolean => {
      if (path.length === len) return true;
      if (--budget < 0) return false;
      const cur = path[path.length - 1];
      const x = cur % size;
      const y = Math.floor(cur / size);
      const nbrs = shuffle([
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ]).filter(([a, b]) => a >= 0 && b >= 0 && a < size && b < size);
      for (const [a, b] of nbrs) {
        const c = b * size + a;
        if (seen.has(c)) continue;
        path.push(c);
        seen.add(c);
        if (dfs()) return true;
        path.pop();
        seen.delete(c);
      }
      return false;
    };
    if (dfs()) return path;
  }
}

export const isAdjacent = (a: number, b: number, size = 5): boolean =>
  Math.abs((a % size) - (b % size)) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) === 1;
