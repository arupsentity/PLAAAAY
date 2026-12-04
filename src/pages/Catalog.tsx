import { useEffect, useMemo, useState } from 'react';
import { useRouter } from '../router';
import { CATEGORIES, CATEGORY_MAP } from '../games/categories';
import { GAMES, newestGames, searchGames } from '../games/catalog';
import type { CategorySlug } from '../games/types';
import { GameGrid } from '../components/GameCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Icon } from '../components/Icon';

type Sort = 'featured' | 'az' | 'new';

export function Catalog() {
  const { search } = useRouter();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<CategorySlug | ''>('');
  const [sort, setSort] = useState<Sort>('featured');

  // Initialise from the URL (?q=…&cat=…) on the client — server renders the full list.
  useEffect(() => {
    const p = new URLSearchParams(search);
    setQ(p.get('q') ?? '');
    const c = p.get('cat') ?? '';
    setCat(c in CATEGORY_MAP ? (c as CategorySlug) : '');
  }, [search]);

  // Reflect filters in the address bar so results can be shared.
  useEffect(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (cat) p.set('cat', cat);
    const qs = p.toString();
    const url = `/games/${qs ? `?${qs}` : ''}`;
    if (window.location.pathname + window.location.search !== url) window.history.replaceState(null, '', url);
  }, [q, cat]);

  const results = useMemo(() => {
    const r = searchGames(q, cat);
    if (sort === 'az') return r.slice().sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'new') {
      const order = newestGames().map((g) => g.slug);
      return r.slice().sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
    }
    return r;
  }, [q, cat, sort]);

  return (
    <div className="wrap page">
      <Breadcrumbs items={[['Home', '/'], ['All games', null]]} />
      <header className="page-head">
        <h1>All {GAMES.length} games</h1>
        <p className="lede">Search by name or skill, filter by category, and press play. Every game is free and runs right here in your browser.</p>
      </header>

      <div className="filters">
        <div className="filter-search">
          <Icon name="search" size={18} />
          <label htmlFor="cat-q" className="sr-only">
            Search games
          </label>
          <input id="cat-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “memory”, “timing” or “snake”" autoComplete="off" enterKeyHint="search" />
          {q && (
            <button type="button" className="icon-btn" onClick={() => setQ('')} aria-label="Clear search">
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
        <div className="filter-sort">
          <label htmlFor="cat-sort">Sort</label>
          <select id="cat-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="featured">By category</option>
            <option value="az">A–Z</option>
            <option value="new">Newest</option>
          </select>
        </div>
      </div>
      <div className="chips" role="group" aria-label="Filter by category">
        <button type="button" className={`chip-btn ${cat === '' ? 'on' : ''}`} aria-pressed={cat === ''} onClick={() => setCat('')}>
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            className={`chip-btn ${cat === c.slug ? 'on' : ''}`}
            aria-pressed={cat === c.slug}
            onClick={() => setCat(cat === c.slug ? '' : c.slug)}
            style={{ ['--cat' as string]: c.color, ['--cat-ink' as string]: c.ink }}
          >
            {c.name.replace(/ Games$/, '')}
          </button>
        ))}
      </div>

      <p className="result-count" aria-live="polite">
        {results.length === GAMES.length ? `Showing all ${GAMES.length} games` : `${results.length} game${results.length === 1 ? '' : 's'} found`}
      </p>
      {results.length > 0 ? (
        <GameGrid games={results} headingLevel={2} />
      ) : (
        <div className="empty">
          <p>No games match “{q}”. Try a shorter word, or clear the filters.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setQ('');
              setCat('');
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
