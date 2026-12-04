import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, GBtn, C, fmtTime } from '../kit/ui';
import { useInterval } from '../kit/hooks';
import { deal, freeTiles, hasMove, type Tile } from '../logic/tile-pairs';
import '../styles/casual-arcade.css';

const PENALTY = 30; // seconds per tile left if you get stuck
const COLS = 6;
const ROWS = 4;
const TW = 1; // tile width in grid units
const TH = 1.3; // tile height in grid units
const PAD = 0.5;
const DX = 0.13; // per-layer offset
const DY = 0.16;
const UNITS_W = COLS * TW + PAD;
const UNITS_H = ROWS * TH + PAD;
const FACE_COLOURS = [C.coral, C.sky, C.mint, C.violet, C.orange, C.pink];

function FaceIcon({ face }: { face: number }) {
  const shape = face % 6;
  const second = face >= 6;
  const fill = second ? '#fff' : FACE_COLOURS[shape];
  const stroke = second ? FACE_COLOURS[(shape + 3) % 6] : C.ink;
  const p = { fill, stroke, strokeWidth: second ? 10 : 6, strokeLinejoin: 'round' as const };
  let el;
  switch (shape) {
    case 0:
      el = <circle cx="50" cy="50" r="34" {...p} />;
      break;
    case 1:
      el = <rect x="18" y="18" width="64" height="64" rx="6" {...p} />;
      break;
    case 2:
      el = <polygon points="50,12 88,84 12,84" {...p} />;
      break;
    case 3:
      el = <polygon points="50,10 88,50 50,90 12,50" {...p} />;
      break;
    case 4:
      el = <polygon points="50,8 62,38 94,40 69,60 78,92 50,73 22,92 31,60 6,40 38,38" {...p} />;
      break;
    default:
      el = <polygon points="50,10 85,30 85,70 50,90 15,70 15,30" {...p} />;
  }
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {el}
      {second && <circle cx="50" cy={shape === 2 ? 60 : 50} r="9" fill={stroke} />}
    </svg>
  );
}

const FACE_NAMES = ['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon'];
const faceName = (f: number) => `${f >= 6 ? 'outlined ' : ''}${FACE_NAMES[f % 6]}`;

function TilePairs({ onFinish, best }: GameProps) {
  const [tiles, setTiles] = useState<Tile[]>(() => deal(12).tiles);
  const [sel, setSel] = useState<number | null>(null);
  const [bad, setBad] = useState<number | null>(null);
  const [secs, setSecs] = useState(0);
  const [stuck, setStuck] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Match two identical free tiles. Free = nothing on top and an open left or right side.' });
  const t0 = useRef(performance.now());
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  useInterval(() => setSecs(Math.floor((performance.now() - t0.current) / 1000)), done.current || stuck ? null : 250);

  const free = useMemo(() => new Set(freeTiles(tiles).map((t) => t.id)), [tiles]);

  const finish = (left: number) => {
    if (done.current) return;
    done.current = true;
    const s = Math.round((performance.now() - t0.current) / 1000);
    if (left === 0)
      onFinish({ score: s, display: `${s} s`, title: 'Board cleared!', detail: `You cleared all 36 tiles in ${fmtTime(s)}.` });
    else {
      const score = s + left * PENALTY;
      onFinish({
        score,
        display: `${score} s`,
        title: 'No moves left',
        detail: `${left} tiles were left after ${fmtTime(s)}; each adds a ${PENALTY}-second penalty.`,
      });
    }
  };

  const tap = (t: Tile) => {
    if (done.current || stuck) return;
    if (!free.has(t.id)) {
      setBad(t.id);
      timers.current.push(window.setTimeout(() => setBad(null), 320));
      setMsg({ kind: 'bad', text: 'That tile is blocked — it needs a clear left or right side and nothing on top.' });
      return;
    }
    if (sel === null || sel === t.id) {
      setSel(sel === t.id ? null : t.id);
      return;
    }
    const other = tiles.find((x) => x.id === sel)!;
    if (other.face !== t.face) {
      setSel(t.id);
      setMsg({ kind: 'bad', text: 'Those two do not match.' });
      return;
    }
    const next = tiles.filter((x) => x.id !== t.id && x.id !== sel);
    setTiles(next);
    setSel(null);
    if (!next.length) {
      setMsg({ kind: 'ok', text: 'Cleared!' });
      timers.current.push(window.setTimeout(() => finish(0), 700));
    } else if (!hasMove(next)) {
      setStuck(true);
      setMsg({ kind: 'bad', text: `No matching free pairs remain — ${next.length} tiles left.` });
    } else setMsg({ kind: 'ok', text: `Pair removed. ${next.length} tiles to go.` });
  };

  const ordered = [...tiles].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);

  return (
    <Stack gap={10}>
      <Hud items={[['Time', fmtTime(secs)], ['Tiles', tiles.length], ['Free pairs', countPairs(tiles, free)], ['Best', best !== null ? `${best} s` : '—']]} />
      <div className="ca-tp-wrap" style={{ aspectRatio: `${UNITS_W} / ${UNITS_H}`, maxWidth: `min(440px, calc(52vh * ${UNITS_W / UNITS_H}))` }}>
        {ordered.map((t) => {
          const isFree = free.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              className={`ca-tp-tile ${isFree ? '' : 'ca-blocked'} ${sel === t.id ? 'ca-sel' : ''} ${bad === t.id ? 'ca-bad' : ''}`}
              style={{
                left: `${((t.x * TW + PAD - t.z * DX) / UNITS_W) * 100}%`,
                top: `${((t.y * TH + PAD - t.z * DY) / UNITS_H) * 100}%`,
                width: `${((TW - 0.06) / UNITS_W) * 100}%`,
                height: `${((TH - 0.06) / UNITS_H) * 100}%`,
                zIndex: t.z * 10 + t.y,
                boxShadow: `${2 + t.z * 2}px ${2 + t.z * 2}px 0 #c9bfae`,
              }}
              onClick={() => tap(t)}
              aria-label={`${faceName(t.face)}, layer ${t.z + 1}${isFree ? '' : ', blocked'}`}
            >
              <FaceIcon face={t.face} />
            </button>
          );
        })}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
      {stuck && (
        <GBtn variant="primary" onClick={() => finish(tiles.length)}>
          See result
        </GBtn>
      )}
    </Stack>
  );
}

function countPairs(tiles: Tile[], free: Set<number>): number {
  const counts = new Map<number, number>();
  for (const t of tiles) if (free.has(t.id)) counts.set(t.face, (counts.get(t.face) ?? 0) + 1);
  let n = 0;
  for (const v of counts.values()) n += Math.floor(v / 2);
  return n;
}

export default defineGame({
  Component: TilePairs,
  scoreOrder: 'lower',
  content: {
    intro:
      'Tile Pairs is a layered matching solitaire. Thirty-six tiles are stacked in three layers, each marked with a shape. Remove them two at a time by matching identical tiles — but only tiles that are free can be picked.\n\nEvery deal is built backwards from an empty table, so there is always at least one way to clear it. Choosing the wrong pair early can still leave you stuck, though.',
    howTo: [
      'A tile is free when no tile sits on top of it and its left or right side is open. Blocked tiles look slightly darker.',
      'Tap a free tile to select it, then tap a free tile with exactly the same design to remove both.',
      'Filled shapes and outlined shapes with a centre dot are different designs.',
      'Clear all 36 tiles as quickly as you can.',
      'If no free matching pair is left, the game stops and you can see your result.',
    ],
    scoring: 'If you clear the board, your score is the time taken in seconds. If you get stuck, each tile left adds a 30-second penalty to your time. Lower is better.',
    why: 'Grabbing the first free pair is rarely best: the tiles you take decide which ones open up next. Thinking about which tiles each removal unlocks is what separates a clean clear from a dead end.',
    tips: [
      'Prioritise tiles on the top layers and at the ends of long rows — they block the most other tiles.',
      'When a design appears four times, think about which two to pair first so the other two are not buried.',
      'The “Free pairs” counter tells you how many matches are available right now.',
      'Avoid clearing a whole row edge early if it leaves a matching tile trapped in the middle.',
    ],
    controls: 'Tap or click tiles.',
  },
});
