import type { CategorySlug, GameMeta } from '../types';

/**
 * Merges the per-category catalog files (src/games/catalog/<category>.ts).
 * Each file default-exports GameMeta[].
 */
const modules = import.meta.glob<{ default: GameMeta[] }>('./*-*.ts', { eager: true });

const ORDER: CategorySlug[] = [
  'brain-games', 'puzzle-games', 'reaction-games', 'memory-games', 'number-games',
  'word-games', 'logic-games', 'quick-challenges', 'casual-games', 'arcade-games',
];

export const GAMES: GameMeta[] = ORDER.flatMap((c) => modules[`./${c}.ts`]?.default ?? []);

export const GAME_MAP: Record<string, GameMeta> = Object.fromEntries(GAMES.map((g) => [g.slug, g]));

export const gamePath = (slug: string) => `/games/${slug}/`;

export const gamesIn = (cat: CategorySlug) => GAMES.filter((g) => g.category === cat);

export const featuredGames = () => GAMES.filter((g) => g.featured);
export const popularGames = () => GAMES.filter((g) => g.popular);
/** Newest first by `added`, then by reverse catalog order for stability. */
export const newestGames = () =>
  GAMES.map((g, i) => ({ g, i }))
    .sort((a, b) => (a.g.added === b.g.added ? b.i - a.i : a.g.added < b.g.added ? 1 : -1))
    .map((x) => x.g);

/** Related games: same category first, then games sharing tags. Deterministic. */
export function relatedGames(slug: string, n = 6): GameMeta[] {
  const g = GAME_MAP[slug];
  if (!g) return [];
  const same = GAMES.filter((x) => x.category === g.category && x.slug !== slug);
  const tagScore = (x: GameMeta) => x.tags.filter((t) => g.tags.includes(t)).length;
  const others = GAMES.filter((x) => x.category !== g.category && tagScore(x) > 0).sort((a, b) => tagScore(b) - tagScore(a));
  const idx = GAMES.indexOf(g);
  const rotated = same.slice(idx % Math.max(1, same.length)).concat(same.slice(0, idx % Math.max(1, same.length)));
  return rotated.slice(0, Math.ceil(n / 2) + 1).concat(others).slice(0, n);
}

/** Search across title, tagline, tags and category name. */
export function searchGames(query: string, cat?: CategorySlug | ''): GameMeta[] {
  const q = query.trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  return GAMES.filter((g) => {
    if (cat && g.category !== cat) return false;
    if (!terms.length) return true;
    const hay = `${g.title} ${g.tagline} ${g.tags.join(' ')} ${g.category.replace('-', ' ')}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  }).sort((a, b) => {
    if (!q) return 0;
    const at = a.title.toLowerCase().includes(q) ? 0 : 1;
    const bt = b.title.toLowerCase().includes(q) ? 0 : 1;
    return at - bt;
  });
}
