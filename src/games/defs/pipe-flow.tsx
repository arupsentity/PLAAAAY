import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { connected, generate, rotateCW, sourceIndex, N as BN, E as BE, S as BS, W as BW } from '../logic/pipe-flow';
import '../styles/puzzle-logic.css';

const SIZES = [5, 6];

type Level = { n: number; base: number[]; rot: number[] };
const makeLevel = (k: number): Level => {
  const n = SIZES[k];
  return { n, base: generate(n), rot: Array(n * n).fill(0) };
};

function maskOf(base: number, rot: number): number {
  let m = base;
  for (let i = 0; i < rot % 4; i++) m = rotateCW(m);
  return m;
}

function PipeTile({ mask, wet, source }: { mask: number; wet: boolean; source: boolean }) {
  const col = wet ? C.sky : '#B9B3C9';
  const arms: [number, string][] = [
    [BN, 'M50 50 L50 0'],
    [BE, 'M50 50 L100 50'],
    [BS, 'M50 50 L50 100'],
    [BW, 'M50 50 L0 50'],
  ];
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
      {arms.map(([bit, d]) => (mask & bit ? <path key={bit} d={d} stroke={col} strokeWidth={26} strokeLinecap="butt" /> : null))}
      <circle cx={50} cy={50} r={source ? 24 : 13} fill={source ? C.violet : col} />
      {source && <circle cx={50} cy={50} r={9} fill="#fff" />}
    </svg>
  );
}

function PipeFlow({ onFinish, best }: GameProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [lv, setLv] = useState<Level>(() => makeLevel(0));
  const [taps, setTaps] = useState(0);
  const [cleared, setCleared] = useState(false);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const masks = useMemo(() => lv.base.map((b, i) => maskOf(b, lv.rot[i])), [lv]);
  const wet = useMemo(() => connected(masks, lv.n), [masks, lv.n]);
  const src = sourceIndex(lv.n);

  const tap = (i: number) => {
    if (cleared) return;
    const rot = lv.rot.slice();
    rot[i] += 1;
    const next = { ...lv, rot };
    const t = taps + 1;
    setLv(next);
    setTaps(t);
    const nm = next.base.map((b, k) => maskOf(b, rot[k]));
    if (connected(nm, lv.n).size === lv.n * lv.n) {
      setCleared(true);
      if (levelIdx === SIZES.length - 1) {
        if (!ended.current) {
          ended.current = true;
          timer.current = window.setTimeout(
            () => onFinish({ score: t, display: `${t} taps`, title: 'Water everywhere', detail: `Both networks connected using ${t} rotations in total.` }),
            1000,
          );
        }
      } else {
        timer.current = window.setTimeout(() => {
          setLevelIdx(levelIdx + 1);
          setLv(makeLevel(levelIdx + 1));
          setCleared(false);
        }, 1100);
      }
    }
  };

  return (
    <Stack>
      <Hud items={[['Level', `${levelIdx + 1} / ${SIZES.length}`], ['Taps', taps], ['Flowing', `${wet.size} / ${lv.n * lv.n}`], ['Best', best ?? '—']]} />
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${lv.n}, minmax(0, 1fr))`, gap: 3, maxWidth: 420, background: '#2B2650', padding: 6, borderRadius: 14 }}>
        {lv.base.map((b, i) => (
          <button
            key={`${levelIdx}-${i}`}
            type="button"
            className="pl-cell"
            style={{ background: wet.has(i) ? '#1F3F6E' : '#3a3466', boxShadow: 'none', borderRadius: 6 }}
            onPointerDown={(e) => {
              e.preventDefault();
              tap(i);
            }}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(i))}
            aria-label={`Pipe ${Math.floor(i / lv.n) + 1}-${(i % lv.n) + 1}${wet.has(i) ? ', connected' : ''}`}
          >
            <div style={{ width: '100%', height: '100%', transform: `rotate(${lv.rot[i] * 90}deg)`, transition: 'transform 0.15s ease-out' }}>
              <PipeTile mask={b} wet={wet.has(i)} source={i === src} />
            </div>
          </button>
        ))}
      </div>
      <Feedback kind={cleared ? 'ok' : 'info'}>{cleared ? (levelIdx === SIZES.length - 1 ? 'Every pipe is flowing!' : 'Connected! Bigger grid next.') : 'Tap a pipe to turn it a quarter turn clockwise.'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PipeFlow,
  scoreOrder: 'lower',
  content: {
    intro:
      'Pipe Flow is a rotation puzzle. Water starts at the purple source and spreads through any pipes whose openings line up, and your job is to turn the tiles until every single tile is filled.\n\nEach board is built from a hidden network with no loops and then every tile is spun, so a full connection is always possible. Clear a five-by-five board and then a six-by-six one.',
    howTo: [
      'Find the purple source tile — water flows out from there.',
      'Tap any tile to rotate it 90 degrees clockwise. Tiles with water in them turn blue.',
      'Line the openings up so the water reaches every tile on the board.',
      'Connect the whole grid to move on; solve both grids to finish.',
    ],
    scoring: 'Your score is the total number of taps (rotations) across both boards. Lower is better.',
    why: 'Most tiles can only sit one way once you look at their neighbours, so the puzzle becomes a chain of small deductions. Working from the edges, where pipes cannot point outwards, is far quicker than spinning tiles at random.',
    tips: [
      'No pipe can point off the edge of the board — start with edge and corner tiles.',
      'A straight piece on an edge must run along that edge.',
      'Dead-end pieces (one opening) are leaves of the network; they never sit next to each other facing inwards.',
      'Count rotations in your head before tapping: three taps is the same as one turn anticlockwise.',
    ],
    controls: 'Tap or click a tile to rotate it. Keyboard: Tab to a tile, then Enter or Space.',
  },
});
