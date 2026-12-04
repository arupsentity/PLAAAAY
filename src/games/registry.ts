import type { GameDef } from './types';

/** One lazily-loaded module per game: src/games/defs/<slug>.tsx (default export = GameDef). */
const loaders = import.meta.glob<{ default: GameDef }>('./defs/*.tsx');
const cache = new Map<string, GameDef>();

const keyFor = (slug: string) => `./defs/${slug}.tsx`;

export function hasGameModule(slug: string): boolean {
  return keyFor(slug) in loaders;
}

export function getLoadedGame(slug: string): GameDef | undefined {
  return cache.get(slug);
}

export async function loadGame(slug: string): Promise<GameDef | undefined> {
  const hit = cache.get(slug);
  if (hit) return hit;
  const loader = loaders[keyFor(slug)];
  if (!loader) return undefined;
  const mod = await loader();
  cache.set(slug, mod.default);
  return mod.default;
}

export function allModuleSlugs(): string[] {
  return Object.keys(loaders).map((k) => k.replace('./defs/', '').replace('.tsx', ''));
}
