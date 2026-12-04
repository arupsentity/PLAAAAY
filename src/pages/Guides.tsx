import { Link } from '../router';
import { GUIDES, GUIDE_MAP, guidePath } from '../content/guides';
import { GAME_MAP, gamePath } from '../games/catalog';
import { CATEGORY_MAP } from '../games/categories';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdSlot } from '../components/AdSlot';

const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

export function GuidesIndex() {
  return (
    <div className="wrap page">
      <Breadcrumbs items={[['Home', '/'], ['Guides', null]]} />
      <header className="page-head">
        <h1>Game guides</h1>
        <p className="lede">Short, practical guides that help you find the right game for the moment — and play it a little better.</p>
      </header>
      <ul className="guide-list" role="list">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link to={guidePath(g.slug)} className="guide-card">
              <h2 className="guide-card-title">{cap(g.h1)}</h2>
              <span className="guide-card-text">{g.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GuidePage({ slug }: { slug: string }) {
  const g = GUIDE_MAP[slug];
  return (
    <div className="wrap page">
      <Breadcrumbs items={[['Home', '/'], ['Guides', '/guides/'], [cap(g.h1), null]]} />
      <article className="prose prose-wide">
        <h1>{cap(g.h1)}</h1>
        {g.intro.map((p, i) => (
          <p key={i} className={i === 0 ? 'lede' : undefined}>
            {p}
          </p>
        ))}
        {g.sections.map((s, si) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            {s.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <ul className="guide-games" role="list">
              {s.games
                .filter((x) => GAME_MAP[x])
                .map((x) => {
                  const m = GAME_MAP[x];
                  const c = CATEGORY_MAP[m.category];
                  return (
                    <li key={x}>
                      <Link to={gamePath(x)} className="guide-game">
                        <span className="dot" style={{ background: c.color }} />
                        <span>
                          <strong>{m.title}</strong>
                          <span className="guide-game-text">{m.tagline}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
            </ul>
            {si === 0 && <AdSlot placement="contentBottom" />}
          </section>
        ))}
        <p className="g-updated">Last updated {new Date(g.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.</p>
        <h2>More guides</h2>
        <ul>
          {GUIDES.filter((x) => x.slug !== slug).map((x) => (
            <li key={x.slug}>
              <Link to={guidePath(x.slug)}>{cap(x.h1)}</Link>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}
