import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/fredoka/wght.css';
import './styles/global.css';
import { App } from './App';
import { RouterProvider } from './router';
import { resolveRoute } from './routes';
import { loadGame } from './games/registry';
import { initAnalytics } from './config/analytics';

async function boot() {
  const path = window.location.pathname;
  const route = resolveRoute(path);
  // Game pages are prerendered with the game's content, so load its module before hydrating.
  if (route.kind === 'game') await loadGame(route.slug);

  const root = document.getElementById('root')!;
  const app = (
    <StrictMode>
      <RouterProvider initialPath={path} initialSearch={window.location.search}>
        <App />
      </RouterProvider>
    </StrictMode>
  );
  // Hydrate only when the prerendered HTML belongs to this route (some servers fall back to another page).
  const ssrPath = root.dataset.ssr ?? '';
  const matches = ssrPath.startsWith('/') && JSON.stringify(resolveRoute(ssrPath)) === JSON.stringify(route);
  if (root.firstElementChild && matches) hydrateRoot(root, app);
  else {
    root.textContent = '';
    createRoot(root).render(app);
  }

  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1500));
  idle(initAnalytics);
}

void boot();
