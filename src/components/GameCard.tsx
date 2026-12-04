import { Link } from '../router';
import { gamePath } from '../games/catalog';
import { CATEGORY_MAP } from '../games/categories';
import type { GameMeta } from '../games/types';
import { CardArt } from './CardArt';

export function GameCard({ game, headingLevel = 3 }: { game: GameMeta; headingLevel?: 2 | 3 }) {
  const cat = CATEGORY_MAP[game.category];
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <Link to={gamePath(game.slug)} className="game-card">
      <CardArt game={game} />
      <span className="game-card-body">
        <H className="game-card-title">{game.title}</H>
        <span className="game-card-tag">{game.tagline}</span>
        <span className="game-card-meta">
          <span className="chip" style={{ background: cat.color, color: cat.ink }}>{cat.name.replace(/ Games$/, '')}</span>
          <span className="chip chip-soft">{game.duration}</span>
        </span>
      </span>
    </Link>
  );
}

export function GameGrid({ games, headingLevel = 3 }: { games: GameMeta[]; headingLevel?: 2 | 3 }) {
  return (
    <ul className="game-grid" role="list">
      {games.map((g) => (
        <li key={g.slug}>
          <GameCard game={g} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
