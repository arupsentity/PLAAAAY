import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { GRID, PIC, makePicture, shuffledPerm, solvedCount, type Picture, type Shape } from '../logic/swap-puzzle';
import '../styles/puzzle-logic.css';

const T = PIC / GRID;

function shapeEl(s: Shape, k: number) {
  const t = `rotate(${s.rot} ${s.x} ${s.y})`;
  if (s.kind === 'circle') return <circle key={k} cx={s.x} cy={s.y} r={s.s * 0.8} fill={s.fill} stroke="#fff" strokeWidth={5} />;
  if (s.kind === 'square') return <rect key={k} x={s.x - s.s * 0.7} y={s.y - s.s * 0.7} width={s.s * 1.4} height={s.s * 1.4} rx={8} fill={s.fill} transform={t} stroke="#fff" strokeWidth={5} />;
  if (s.kind === 'diamond')
    return <path key={k} d={`M${s.x} ${s.y - s.s} L${s.x + s.s * 0.7} ${s.y} L${s.x} ${s.y + s.s} L${s.x - s.s * 0.7} ${s.y} Z`} fill={s.fill} transform={t} stroke="#fff" strokeWidth={5} />;
  return <path key={k} d={`M${s.x} ${s.y - s.s} L${s.x + s.s * 0.9} ${s.y + s.s * 0.7} L${s.x - s.s * 0.9} ${s.y + s.s * 0.7} Z`} fill={s.fill} transform={t} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />;
}

function PictureDefs({ pic, id }: { pic: Picture; id: string }) {
  const wave = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= PIC; x += 10) pts.push(`${x} ${(pic.wave.y + pic.wave.amp * Math.sin((x / PIC) * Math.PI * 2.4 + pic.wave.phase)).toFixed(1)}`);
    return pts;
  }, [pic]);
  const rings = [];
  for (let r = pic.sun.r; r > 10; r -= 28) rings.push(r);
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bg`} x1={pic.dir[0]} y1={pic.dir[1]} x2={pic.dir[2]} y2={pic.dir[3]}>
          <stop offset="0" stopColor={pic.from} />
          <stop offset="1" stopColor={pic.to} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="1" stopColor={pic.sun.fill} stopOpacity="0.95" />
        </radialGradient>
        <g id={`${id}-pic`}>
          <rect x={0} y={0} width={PIC} height={PIC} fill={`url(#${id}-bg)`} />
          <circle cx={pic.sun.x} cy={pic.sun.y} r={pic.sun.r} fill={`url(#${id}-sun)`} />
          {rings.map((r) => (
            <circle key={r} cx={pic.sun.x} cy={pic.sun.y} r={r} fill="none" stroke={pic.sun.ring} strokeOpacity={0.55} strokeWidth={6} />
          ))}
          <path d={`M0 ${PIC} L${wave.join(' L')} L${PIC} ${PIC} Z`} fill={pic.wave.colour} fillOpacity={0.6} />
          <path d={`M${wave.join(' L')}`} fill="none" stroke={C.ink} strokeWidth={6} strokeOpacity={0.75} />
          {pic.shapes.map(shapeEl)}
        </g>
      </defs>
    </svg>
  );
}

function SwapPuzzle({ onFinish, best }: GameProps) {
  const [pic] = useState(makePicture);
  const [id] = useState(() => `plsw${Math.random().toString(36).slice(2, 8)}`);
  const [perm, setPerm] = useState<number[]>(() => shuffledPerm());
  const [sel, setSel] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [done, setDone] = useState(false);
  const [flash, setFlash] = useState<number[]>([]);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Minimum swaps = tiles − cycles of the starting permutation.
  const [minSwaps] = useState(() => {
    const seen = new Set<number>();
    let cycles = 0;
    perm.forEach((_, i) => {
      if (seen.has(i)) return;
      cycles++;
      let j = i;
      while (!seen.has(j)) {
        seen.add(j);
        j = perm[j];
      }
    });
    return perm.length - cycles;
  });

  const tap = (pos: number) => {
    if (done || perm[pos] === pos) return;
    if (sel === null) {
      setSel(pos);
      return;
    }
    if (sel === pos) {
      setSel(null);
      return;
    }
    const np = perm.slice();
    [np[sel], np[pos]] = [np[pos], np[sel]];
    const s = swaps + 1;
    setPerm(np);
    setSel(null);
    setSwaps(s);
    setFlash([sel, pos]);
    if (solvedCount(np) === np.length) {
      setDone(true);
      if (!ended.current) {
        ended.current = true;
        timer.current = window.setTimeout(
          () => onFinish({ score: s, display: `${s} swaps`, title: 'Picture restored', detail: `You rebuilt the picture in ${s} swaps. The fewest possible for this shuffle was ${minSwaps}.` }),
          1100,
        );
      }
    }
  };

  const placed = solvedCount(perm);
  return (
    <Stack gap={12}>
      <PictureDefs pic={pic} id={id} />
      <Hud items={[['Swaps', swaps], ['In place', `${placed} / ${perm.length}`], ['Best', best ?? '—']]} />
      <div className="pl-row" style={{ gap: 10 }}>
        <svg viewBox={`0 0 ${PIC} ${PIC}`} width={64} height={64} style={{ borderRadius: 8, boxShadow: '0 0 0 2px #E8E1D6' }} aria-label="Finished picture preview" role="img">
          <use href={`#${id}-pic`} />
        </svg>
        <span className="g-muted" style={{ fontSize: 14, color: C.muted, maxWidth: 220 }}>
          Rebuild this picture. Tap two tiles to swap them.
        </span>
      </div>
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`, gap: done ? 0 : 3, maxWidth: 400, transition: 'gap 0.3s' }}>
        {perm.map((tile, pos) => {
          const ok = tile === pos;
          const sx = (tile % GRID) * T;
          const sy = Math.floor(tile / GRID) * T;
          return (
            <button
              key={pos}
              type="button"
              className={`pl-cell ${flash.includes(pos) ? 'pl-pop' : ''}`}
              onPointerDown={(e) => {
                e.preventDefault();
                tap(pos);
              }}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(pos))}
              aria-label={`Tile at row ${Math.floor(pos / GRID) + 1}, column ${(pos % GRID) + 1}${ok ? ', in place' : ''}${sel === pos ? ', selected' : ''}`}
              style={{
                borderRadius: done ? 0 : 6,
                boxShadow: sel === pos ? `inset 0 0 0 4px ${C.ink}, inset 0 0 0 6px #fff` : 'none',
                cursor: ok ? 'default' : 'pointer',
                transform: sel === pos ? 'scale(0.94)' : undefined,
              }}
            >
              <svg viewBox={`${sx} ${sy} ${T} ${T}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: 'block' }} aria-hidden="true">
                <use href={`#${id}-pic`} />
              </svg>
              {ok && !done && (
                <span style={{ position: 'absolute', right: 4, bottom: 4, width: 16, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg viewBox="0 0 16 16" width={12} height={12} aria-hidden="true">
                    <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke={C.ok} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <Feedback kind={done ? 'ok' : 'info'}>{done ? 'Picture complete!' : sel !== null ? 'Now tap the tile to swap with.' : 'Tiles with a tick are locked in place.'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: SwapPuzzle,
  scoreOrder: 'lower',
  content: {
    intro:
      'Pattern Swap cuts a freshly generated picture — a colour gradient, rings, a wave and bold shapes — into sixteen tiles and shuffles them. Swap tiles two at a time until the picture is whole again.\n\nEvery picture is randomly made for your game, so you cannot memorise it; you have to read the clues in each tile.',
    howTo: [
      'Glance at the small preview to see the finished picture.',
      'Tap a tile to select it, then tap another tile to swap the two.',
      'A tile that lands in its correct spot shows a small tick and locks in place.',
      'Keep swapping until all sixteen tiles are home.',
    ],
    scoring: 'Your score is the number of swaps. Lower is better. The result screen also shows the fewest swaps that shuffle could have been solved in.',
    why: 'Each tile carries partial clues — a slice of gradient colour, an arc of a ring, part of the wavy line — and you combine them to pin down where it belongs. Doing it in few swaps means placing every tile directly rather than shuffling and hoping.',
    tips: [
      'Use the background gradient to judge which corner a tile comes from.',
      'Ring arcs curve around the big circle, so the direction they bend tells you which side of it the tile sits.',
      'The dark wavy line runs across the full width; follow it from one side to the other.',
      'Aim to put at least one tile in its final position with every swap — that is how you reach the minimum.',
    ],
    controls: 'Tap or click two tiles to swap them. Keyboard: Tab to a tile, Enter or Space to select.',
  },
});
