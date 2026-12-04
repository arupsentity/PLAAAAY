/** Local-only storage helpers. Nothing here ever leaves the device. */
const PREFIX = 'plaaaay:';

function get<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function set(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — scores are optional */
  }
}

export interface BestScore {
  score: number;
  display: string;
}

export const getBest = (slug: string): BestScore | null => get<BestScore | null>(`best:${slug}`, null);
export const setBest = (slug: string, b: BestScore) => set(`best:${slug}`, b);

export function isBetter(order: 'higher' | 'lower' | 'none', score: number, best: BestScore | null): boolean {
  if (order === 'none') return false;
  if (!best) return true;
  return order === 'higher' ? score > best.score : score < best.score;
}

/** Recently played slugs, newest first (max 12). */
export const getRecent = (): string[] => get<string[]>('recent', []);
export function pushRecent(slug: string): void {
  set('recent', [slug, ...getRecent().filter((s) => s !== slug)].slice(0, 12));
}
