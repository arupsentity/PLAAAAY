import { CATEGORY_MAP } from '../games/categories';
import type { GameMeta } from '../games/types';

const PALETTE = ['#FF5A47', '#FFC233', '#1FC995', '#7A5CFF', '#3DA5FF', '#FF73B9', '#FF8A2B', '#8BD13A', '#18B6C9'];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Deterministic, original abstract cover art for a game card — pure SVG, no image requests. */
export function CardArt({ game }: { game: GameMeta }) {
  const cat = CATEGORY_MAP[game.category];
  let h = hash(game.slug);
  const next = (n: number) => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    return h % n;
  };
  const cols = PALETTE.filter((c) => c.toUpperCase() !== cat.color.toUpperCase());
  const shapes = [];
  for (let i = 0; i < 4; i++) {
    const kind = next(5);
    const x = 20 + next(120);
    const y = 10 + next(80);
    const s = 18 + next(34);
    const fill = cols[next(cols.length)];
    const rot = next(60) - 30;
    const key = `s${i}`;
    if (kind === 0) shapes.push(<circle key={key} cx={x} cy={y} r={s / 2} fill={fill} />);
    else if (kind === 1) shapes.push(<rect key={key} x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s / 4} fill={fill} transform={`rotate(${rot} ${x} ${y})`} />);
    else if (kind === 2) shapes.push(<path key={key} d={`M${x - s / 2} ${y + s / 2.4}L${x} ${y - s / 2}L${x + s / 2} ${y + s / 2.4}Z`} fill={fill} strokeLinejoin="round" stroke={fill} strokeWidth={4} transform={`rotate(${rot} ${x} ${y})`} />);
    else if (kind === 3) shapes.push(<circle key={key} cx={x} cy={y} r={s / 2.4} fill="none" stroke={fill} strokeWidth={6} />);
    else
      shapes.push(
        <g key={key} fill={fill}>
          {[0, 1, 2].map((j) => (
            <circle key={j} cx={x - 12 + j * 12} cy={y} r={3.6} />
          ))}
        </g>,
      );
  }
  return (
    <svg className="card-art" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="160" height="100" fill={cat.color} />
      <g opacity="0.95">{shapes}</g>
      <g transform="translate(124 64) scale(1.2)" fill="none" stroke={cat.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.55">
        <path d={cat.icon} />
      </g>
    </svg>
  );
}
