import { useEffect, useState } from 'react';
import { Link } from '../router';
import { CATEGORY_MAP, categoryPath } from '../games/categories';
import { GAME_MAP, gamesIn, gamePath, relatedGames } from '../games/catalog';
import { getLoadedGame, loadGame } from '../games/registry';
import type { GameDef } from '../games/types';
import { GameShell } from '../components/GameShell';
import { GameGrid } from '../components/GameCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdSlot } from '../components/AdSlot';
import { Icon } from '../components/Icon';

export function GamePage({ slug }: { slug: string }) {
  const meta = GAME_MAP[slug];
  const cat = CATEGORY_MAP[meta.category];
  const [def, setDef] = useState<GameDef | undefined>(() => getLoadedGame(slug));

  useEffect(() => {
    const cached = getLoadedGame(slug);
    if (cached) setDef(cached);
    else {
      setDef(undefined);
      void loadGame(slug).then(setDef);
    }
  }, [slug]);

  const related = relatedGames(slug, 6);
  const sameCat = gamesIn(meta.category).filter((g) => g.slug !== slug);
  const c = def?.content;

  return (
    <div className="wrap page game-page">
      <Breadcrumbs items={[['Home', '/'], [cat.name, categoryPath(cat.slug)], [meta.title, null]]} />
      <header className="game-head">
        <h1>{meta.title}</h1>
        <p className="lede">{meta.tagline}</p>
        <ul className="game-facts" aria-label="Game details">
          <li>
            <Link to={categoryPath(cat.slug)} className="chip" style={{ background: cat.color, color: cat.ink }}>
              {cat.name}
            </Link>
          </li>
          <li className="chip chip-soft">Difficulty: {meta.difficulty}</li>
          <li className="chip chip-soft">
            <Icon name="clock" size={14} /> {meta.duration}
          </li>
          <li className="chip chip-soft">Free · No download</li>
        </ul>
      </header>

      {def ? (
        <GameShell meta={meta} def={def} />
      ) : (
        <div className="shell shell-loading" aria-busy="true">
          <div className="shell-stage">
            <p className="shell-goal">Loading {meta.title}…</p>
          </div>
        </div>
      )}

      <AdSlot placement="gameBelow" />

      {c && (
        <div className="prose-grid">
          <article className="prose">
            <h2>What is {meta.title}?</h2>
            {c.intro.split('\n\n').map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <h2>How to play</h2>
            <ol>
              {c.howTo.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            <p>
              <strong>Controls:</strong> {c.controls}
            </p>
            <h2>How scoring works</h2>
            <p>{c.scoring}</p>
            <h2>Why it’s a good challenge</h2>
            <p>{c.why}</p>
            <h2>Tips to improve</h2>
            <ul>
              {c.tips.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </article>
          <aside className="side-card">
            <h2 className="side-h">More {cat.name.toLowerCase()}</h2>
            <ul className="side-links">
              {sameCat.slice(0, 8).map((g) => (
                <li key={g.slug}>
                  <Link to={gamePath(g.slug)}>{g.title}</Link>
                </li>
              ))}
            </ul>
            <Link to={categoryPath(cat.slug)} className="btn btn-ghost btn-block">
              All {cat.name.toLowerCase()}
            </Link>
          </aside>
        </div>
      )}

      <section className="home-sec" aria-labelledby="related-h">
        <div className="sec-head">
          <h2 id="related-h">You might also like</h2>
          <Link to="/games/" className="sec-link">
            All games <Icon name="arrow" size={16} />
          </Link>
        </div>
        <GameGrid games={related} />
      </section>

      <AdSlot placement="contentBottom" />
    </div>
  );
}
