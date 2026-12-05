import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useRouter } from '../router';
import { CATEGORIES, categoryPath } from '../games/categories';
import { GAMES, gamePath } from '../games/catalog';
import { Logo } from './Logo';
import { Icon } from './Icon';

export function RandomGameLink({ className = 'btn btn-ghost', children }: { className?: string; children?: React.ReactNode }) {
  const { navigate, path } = useRouter();
  return (
    <a
      href="/games/"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        const pool = GAMES.filter((g) => gamePath(g.slug) !== path);
        navigate(gamePath(pool[Math.floor(Math.random() * pool.length)].slug));
      }}
    >
      {children ?? (
        <>
          <Icon name="dice" size={18} /> <span>Random game</span>
        </>
      )}
    </a>
  );
}

export function HeaderSearch({ id, autoFocus }: { id: string; autoFocus?: boolean }) {
  const { navigate } = useRouter();
  const [q, setQ] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/games/${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };
  return (
    <form role="search" className="hdr-search" action="/games/" method="get" onSubmit={submit}>
      <label htmlFor={id} className="sr-only">
        Search games
      </label>
      <Icon name="search" size={18} />
      <input id={id} name="q" type="search" placeholder={`Search ${GAMES.length} games…`} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" autoFocus={autoFocus} enterKeyHint="search" />
    </form>
  );
}

export function Header() {
  const { path, loading } = useRouter();
  const hdr = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close any open dropdowns and the mobile menu after navigation.
  useEffect(() => {
    hdr.current?.querySelectorAll('details[open]').forEach((d) => d.removeAttribute('open'));
    setMenuOpen(false);
  }, [path]);

  // Keep the mobile panel independently scrollable. Locking body overflow
  // here can trap touch scrolling on iOS Safari and make the menu feel frozen.
  return (
    <header className="site-header" ref={hdr}>
      <div className={`load-bar ${loading ? 'on' : ''}`} aria-hidden="true" />
      <div className="wrap hdr-row">
        <Link to="/" className="hdr-logo" aria-label="PLAAAAY home">
          <span className="only-wide">
            <Logo height={34} uid="hdr" />
          </span>
          <span className="only-narrow">
            <Logo height={28} compact uid="hdrc" />
          </span>
        </Link>
        <nav className="hdr-nav" aria-label="Main">
          <Link to="/games/" className={path.startsWith('/games/') ? 'active' : ''}>
            All games
          </Link>
          <details className="dd">
            <summary className={path.startsWith('/category/') ? 'active' : ''}>
              Categories <Icon name="chevron" size={16} />
            </summary>
            <div className="dd-panel">
              {CATEGORIES.map((c) => (
                <Link key={c.slug} to={categoryPath(c.slug)} className="dd-item">
                  <span className="dot" style={{ background: c.color }} />
                  {c.name}
                </Link>
              ))}
            </div>
          </details>
          <Link to="/guides/" className={path.startsWith('/guides/') ? 'active' : ''}>
            Guides
          </Link>
        </nav>
        <div className="hdr-tools">
          <HeaderSearch id="hdr-q" />
          <RandomGameLink className="btn btn-sun hdr-random" />
          <button type="button" className="icon-btn hdr-menu-btn" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((o) => !o)}>
            <Icon name={menuOpen ? 'close' : 'menu'} size={24} />
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>
      <div id="mobile-menu" className={`mobile-menu ${menuOpen ? 'open' : ''}`} hidden={!menuOpen}>
        <div className="wrap">
          <HeaderSearch id="mm-q" />
          <div className="mm-links">
            <Link to="/games/">All games</Link>
            <Link to="/guides/">Guides</Link>
            <RandomGameLink className="mm-random">
              <Icon name="dice" size={18} /> Random game
            </RandomGameLink>
          </div>
          <p className="mm-h">Categories</p>
          <div className="mm-cats">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} to={categoryPath(c.slug)}>
                <span className="dot" style={{ background: c.color }} />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
