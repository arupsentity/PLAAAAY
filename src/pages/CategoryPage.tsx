import { Link } from '../router';
import { CATEGORIES, CATEGORY_MAP, categoryPath } from '../games/categories';
import { gamesIn, gamePath } from '../games/catalog';
import type { CategorySlug } from '../games/types';
import { GameGrid } from '../components/GameCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdSlot } from '../components/AdSlot';
import { Icon } from '../components/Icon';

export function CategoryPage({ slug }: { slug: CategorySlug }) {
  const c = CATEGORY_MAP[slug];
  const games = gamesIn(slug);
  const easiest = games.filter((g) => g.difficulty === 'Easy').slice(0, 3);
  return (
    <div className="page">
      <div className="cat-hero" style={{ ['--cat' as string]: c.color, ['--cat-ink' as string]: c.ink }}>
        <div className="wrap">
          <Breadcrumbs items={[['Home', '/'], ['All games', '/games/'], [c.name, null]]} />
          <div className="cat-hero-row">
            <span className="cat-hero-icon">
              <Icon path={c.icon} size={34} />
            </span>
            <div>
              <h1>{c.name}</h1>
              <p className="lede">{c.short}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="wrap">
        <section aria-labelledby="cat-games" className="home-sec">
          <h2 id="cat-games" className="sr-only">
            {games.length} {c.name.toLowerCase()} to play
          </h2>
          <GameGrid games={games} />
        </section>

        <AdSlot placement="categoryMid" />

        <div className="prose-grid">
          <article className="prose">
            <h2>About {c.name.toLowerCase()}</h2>
            {c.intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {easiest.length > 0 && (
              <>
                <h3>Where to start</h3>
                <p>
                  New to {c.name.toLowerCase()}? Try{' '}
                  {easiest.map((g, i) => (
                    <span key={g.slug}>
                      <Link to={gamePath(g.slug)}>{g.title}</Link>
                      {i < easiest.length - 2 ? ', ' : i === easiest.length - 2 ? ' or ' : ''}
                    </span>
                  ))}{' '}
                  — they are the gentlest introduction in this category.
                </p>
              </>
            )}
            <h3>Every game in this category</h3>
            <ul>
              {games.map((g) => (
                <li key={g.slug}>
                  <Link to={gamePath(g.slug)}>{g.title}</Link> — {g.tagline}
                </li>
              ))}
            </ul>
          </article>
          <aside className="side-card">
            <h2 className="side-h">What these games exercise</h2>
            <ul className="skill-list">
              {c.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <h2 className="side-h">Other categories</h2>
            <ul className="side-links">
              {CATEGORIES.filter((x) => x.slug !== slug).map((x) => (
                <li key={x.slug}>
                  <Link to={categoryPath(x.slug)}>
                    <span className="dot" style={{ background: x.color }} />
                    {x.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/games/" className="btn btn-ghost btn-block">
              Browse all games
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
