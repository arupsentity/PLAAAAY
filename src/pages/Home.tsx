import { useEffect, useState } from 'react';
import { Link } from '../router';
import { CATEGORIES, CATEGORY_MAP, categoryPath } from '../games/categories';
import { GAMES, GAME_MAP, featuredGames, gamePath, newestGames, popularGames } from '../games/catalog';
import { GUIDES, guidePath } from '../content/guides';
import { GameGrid } from '../components/GameCard';
import { CategoryCard } from '../components/CategoryCard';
import { CardArt } from '../components/CardArt';
import { AdSlot } from '../components/AdSlot';
import { RandomGameLink } from '../components/Header';
import { Icon } from '../components/Icon';
import { getRecent } from '../lib/storage';

const MOODS: { label: string; text: string; to: string; color: string }[] = [
  { label: 'Got 60 seconds?', text: 'One rule, one timer, one score.', to: categoryPath('quick-challenges'), color: '#FF8A2B' },
  { label: 'Need waking up?', text: 'Reflex tests that punish blinking.', to: categoryPath('reaction-games'), color: '#FF5A47' },
  { label: 'Want to think?', text: 'Outsmart the computer, crack the grid.', to: categoryPath('logic-games'), color: '#18B6C9' },
  { label: 'Just unwinding?', text: 'Sort, match and stack at your own pace.', to: categoryPath('casual-games'), color: '#8BD13A' },
];

function Section({ id, title, link, children, sub }: { id: string; title: string; link?: [string, string]; children: React.ReactNode; sub?: string }) {
  return (
    <section className="home-sec" aria-labelledby={id}>
      <div className="sec-head">
        <div>
          <h2 id={id}>{title}</h2>
          {sub && <p className="sec-sub">{sub}</p>}
        </div>
        {link && (
          <Link to={link[1]} className="sec-link">
            {link[0]} <Icon name="arrow" size={16} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function Home() {
  const featured = featuredGames();
  const heroTiles = featured.slice(0, 4);
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => setRecent(getRecent().filter((s) => GAME_MAP[s]).slice(0, 4)), []);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>
              Free games that start <span className="hl">the moment you tap.</span>
            </h1>
            <p className="hero-sub">
              {GAMES.length} original browser games — brain teasers, puzzles, reflex tests, word games and arcade action. No downloads. No sign-up. Play first, ask questions later.
            </p>
            <div className="hero-cta">
              <Link to="/games/" className="btn btn-play btn-lg">
                <Icon name="play" size={22} /> Explore games
              </Link>
              <RandomGameLink className="btn btn-ghost btn-lg" />
            </div>
            <ul className="hero-facts" aria-label="Why PLAAAAY">
              <li>No downloads</li>
              <li>No accounts</li>
              <li>Phone &amp; desktop</li>
            </ul>
          </div>
          <div className="hero-tiles" aria-label="Featured games">
            {heroTiles.map((g, i) => (
              <Link key={g.slug} to={gamePath(g.slug)} className={`hero-tile t${i}`}>
                <CardArt game={g} />
                <span className="hero-tile-label">
                  <span className="hero-tile-cat">{CATEGORY_MAP[g.category].name}</span>
                  <span className="hero-tile-name">{g.title}</span>
                </span>
                <span className="hero-tile-play" aria-hidden="true">
                  <Icon name="play" size={18} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap">
        {recent.length > 0 && (
          <Section id="h-recent" title="Jump back in" sub="Games you played recently on this device.">
            <GameGrid games={recent.map((s) => GAME_MAP[s])} />
          </Section>
        )}

        <Section id="h-featured" title="Featured games" link={['All games', '/games/']} sub="One standout from every category.">
          <GameGrid games={featured} />
        </Section>

        <Section id="h-cats" title="Pick a category">
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <CategoryCard key={c.slug} cat={c} />
            ))}
          </div>
        </Section>

        <Section id="h-popular" title="Popular picks" sub="Familiar formats everybody knows how to play — rebuilt with original designs.">
          <GameGrid games={popularGames().slice(0, 8)} />
        </Section>

        <AdSlot placement="homeMid" />

        <Section id="h-new" title="Fresh on PLAAAAY" sub="The latest additions to the catalogue.">
          <GameGrid games={newestGames().slice(0, 8)} />
        </Section>

        <Section id="h-mood" title="Not sure what to play?">
          <div className="mood-grid">
            {MOODS.map((m) => (
              <Link key={m.label} to={m.to} className="mood" style={{ ['--mood' as string]: m.color }}>
                <span className="mood-label">{m.label}</span>
                <span className="mood-text">{m.text}</span>
                <Icon name="arrow" size={20} />
              </Link>
            ))}
          </div>
        </Section>

        <Section id="h-guides" title="Guides" link={['All guides', '/guides/']}>
          <ul className="guide-list" role="list">
            {GUIDES.slice(0, 3).map((g) => (
              <li key={g.slug}>
                <Link to={guidePath(g.slug)} className="guide-card">
                  <span className="guide-card-title">{g.h1.replace(/^./, (c) => c.toUpperCase())}</span>
                  <span className="guide-card-text">{g.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <section className="about-strip" aria-labelledby="h-about">
          <h2 id="h-about">What is PLAAAAY?</h2>
          <p>
            PLAAAAY is a free collection of {GAMES.length} original games that run directly in your web browser. Every game is short, works with touch and keyboard, and saves your best score only on your own device. There is nothing to install and no account to create —
            open a game, press Play, and see if you can beat yourself.
          </p>
          <Link to="/about/" className="sec-link">
            More about PLAAAAY <Icon name="arrow" size={16} />
          </Link>
        </section>
      </div>
    </>
  );
}
