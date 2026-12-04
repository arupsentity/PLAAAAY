import { renderToString } from 'react-dom/server';
import { App } from './App';
import { RouterProvider } from './router';
import { getMeta, renderHead, resolveRoute, allPaths } from './routes';
import { loadGame } from './games/registry';

export async function render(url: string): Promise<{ html: string; head: string; status: number }> {
  const route = resolveRoute(url);
  if (route.kind === 'game') await loadGame(route.slug);
  const html = renderToString(
    <RouterProvider initialPath={url}>
      <App />
    </RouterProvider>,
  );
  return { html, head: renderHead(getMeta(route)), status: route.kind === 'notfound' ? 404 : 200 };
}

export { allPaths, getMeta, resolveRoute };
export { GAMES, gamePath, gamesIn } from './games/catalog';
export { CATEGORIES, categoryPath } from './games/categories';
export { GUIDES, guidePath } from './content/guides';
export { SITE, SITE_URL, absUrl } from './config/site';
export { loadGame } from './games/registry';
