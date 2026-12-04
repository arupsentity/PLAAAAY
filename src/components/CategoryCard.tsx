import { Link } from '../router';
import { categoryPath } from '../games/categories';
import { gamesIn } from '../games/catalog';
import type { Category } from '../games/types';
import { Icon } from './Icon';

export function CategoryCard({ cat }: { cat: Category }) {
  return (
    <Link to={categoryPath(cat.slug)} className="cat-card" style={{ ['--cat' as string]: cat.color, ['--cat-ink' as string]: cat.ink }}>
      <span className="cat-card-icon">
        <Icon path={cat.icon} size={26} />
      </span>
      <span className="cat-card-name">{cat.name}</span>
      <span className="cat-card-count">{gamesIn(cat.slug).length} games</span>
    </Link>
  );
}
