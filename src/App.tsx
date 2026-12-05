import { useEffect, useRef } from 'react';
import { useRouter } from './router';
import { applyHead, getMeta, resolveRoute } from './routes';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Catalog } from './pages/Catalog';
import { CategoryPage } from './pages/CategoryPage';
import { GamePage } from './pages/GamePage';
import { GuidePage, GuidesIndex } from './pages/Guides';
import { About, NotFound, Privacy, Terms } from './pages/Static';

export function App() {
  const { path } = useRouter();
  const route = resolveRoute(path);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    applyHead(getMeta(route));
    // Move focus to the main heading for screen-reader users after navigation.
    const h1 = document.querySelector('main h1') as HTMLElement | null;
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  let page: JSX.Element;
  switch (route.kind) {
    case 'home':
      page = <Home />;
      break;
    case 'catalog':
      page = <Catalog />;
      break;
    case 'category':
      page = <CategoryPage slug={route.slug} />;
      break;
    case 'game':
      page = <GamePage key={route.slug} slug={route.slug} />;
      break;
    case 'guides':
      page = <GuidesIndex />;
      break;
    case 'guide':
      page = <GuidePage slug={route.slug} />;
      break;
    case 'about':
      page = <About />;
      break;
    case 'privacy':
      page = <Privacy />;
      break;
    case 'terms':
      page = <Terms />;
      break;
    default:
      page = <NotFound />;
  }

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main">{page}</main>
      {route.kind !== 'home' && <Footer />}
    </>
  );
}
