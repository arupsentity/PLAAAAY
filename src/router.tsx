import { createContext, useCallback, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { resolveRoute } from './routes';
import { loadGame } from './games/registry';

interface RouterState {
  path: string;
  search: string;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
  loading: boolean;
}

const Ctx = createContext<RouterState>({ path: '/', search: '', navigate: () => {}, loading: false });

export const useRouter = () => useContext(Ctx);

/** Ensure a route's lazy data (game module) is ready before showing it. */
async function prepare(path: string) {
  const r = resolveRoute(path);
  if (r.kind === 'game') await loadGame(r.slug);
}

export function RouterProvider({ initialPath, initialSearch = '', children }: { initialPath: string; initialSearch?: string; children: ReactNode }) {
  const [loc, setLoc] = useState({ path: initialPath, search: initialSearch });
  const [loading, setLoading] = useState(false);

  const go = useCallback(async (to: string, replace = false, fromPop = false) => {
    const url = new URL(to, window.location.href);
    if (url.origin !== window.location.origin) {
      window.location.href = to;
      return;
    }
    setLoading(true);
    try {
      await prepare(url.pathname);
    } catch {
      // chunk failed (e.g. after a deploy) — fall back to a full page load
      window.location.href = url.href;
      return;
    }
    setLoading(false);
    if (!fromPop) {
      const state = url.pathname + url.search + url.hash;
      if (replace) window.history.replaceState(null, '', state);
      else window.history.pushState(null, '', state);
    }
    setLoc({ path: url.pathname, search: url.search });
    if (!fromPop) {
      if (url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView();
      else window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    const onPop = () => void go(window.location.pathname + window.location.search, false, true);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [go]);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => void go(to, !!opts?.replace), [go]);

  return <Ctx.Provider value={{ path: loc.path, search: loc.search, navigate, loading }}>{children}</Ctx.Provider>;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/** Internal link: real <a href> for crawlers, client-side navigation for people. */
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
