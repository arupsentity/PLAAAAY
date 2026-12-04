import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { N, adjacent, clearCells, collapse, findMatches, findMove, newBoard, reshuffle, swapped, type Board } from '../logic/gem-swap';
import '../styles/casual-arcade.css';

const MOVES = 25;
const GEM_COLOURS = [C.coral, C.sky, C.sun, C.mint, C.violet, C.pink];
const GEM_NAMES = ['red circle', 'blue square', 'yellow diamond', 'green triangle', 'purple hexagon', 'pink star'];

function Gem({ kind }: { kind: number }) {
  const fill = GEM_COLOURS[kind];
  const stroke = C.ink;
  const common = { fill, stroke, strokeWidth: 5, strokeLinejoin: 'round' as const };
  let shape;
  switch (kind) {
    case 0:
      shape = <circle cx="50" cy="50" r="34" {...common} />;
      break;
    case 1:
      shape = <rect x="18" y="18" width="64" height="64" rx="10" {...common} />;
      break;
    case 2:
      shape = <polygon points="50,12 86,50 50,88 14,50" {...common} />;
      break;
    case 3:
      shape = <polygon points="50,14 88,82 12,82" {...common} />;
      break;
    case 4:
      shape = <polygon points="50,12 84,31 84,69 50,88 16,69 16,31" {...common} />;
      break;
    default:
      shape = <polygon points="50,10 61,38 91,39 67,58 76,88 50,70 24,88 33,58 9,39 39,38" {...common} />;
  }
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block', pointerEvents: 'none' }}>
      {shape}
      <circle cx="38" cy="36" r="6" fill="#fff" opacity="0.7" />
    </svg>
  );
}

const sleep = (ms: number, timers: number[]) => new Promise<void>((res) => timers.push(window.setTimeout(res, ms)));

function GemSwap({ onFinish, best }: GameProps) {
  const [board, setBoard] = useState<Board>(newBoard);
  const [sel, setSel] = useState<number | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [gone, setGone] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(MOVES);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Swap two neighbouring gems to make a line of three.' });
  const alive = useRef(true);
  const timers = useRef<number[]>([]);
  const finished = useRef(false);
  const scoreRef = useRef(0);
  const movesRef = useRef(MOVES);
  const down = useRef<{ i: number; x: number; y: number } | null>(null);

  useEffect(
    () => () => {
      alive.current = false;
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  const trySwap = async (a: number, z: number) => {
    if (busy || finished.current) return;
    setSel(null);
    setBusy(true);
    let b = swapped(board, a, z);
    setBoard(b);
    let matches = findMatches(b);
    if (!matches.size) {
      setMsg({ kind: 'bad', text: 'No match — swapped back.' });
      await sleep(260, timers.current);
      if (!alive.current) return;
      setBoard(board);
      setBusy(false);
      return;
    }
    movesRef.current -= 1;
    setMoves(movesRef.current);
    let chain = 1;
    let gained = 0;
    while (matches.size) {
      await sleep(chain === 1 ? 180 : 120, timers.current);
      if (!alive.current) return;
      setGone(matches);
      const pts = matches.size * 10 * chain;
      gained += pts;
      scoreRef.current += pts;
      setScore(scoreRef.current);
      await sleep(240, timers.current);
      if (!alive.current) return;
      b = collapse(clearCells(b, matches));
      setGone(new Set());
      setBoard(b);
      matches = findMatches(b);
      if (matches.size) chain++;
    }
    setMsg({ kind: 'ok', text: chain > 1 ? `+${gained} — ${chain}x cascade!` : `+${gained}` });
    if (!findMove(b)) {
      await sleep(300, timers.current);
      if (!alive.current) return;
      b = reshuffle(b);
      setBoard(b);
      setMsg({ kind: 'info', text: 'No moves left — gems reshuffled.' });
    }
    setBusy(false);
    if (movesRef.current <= 0 && !finished.current) {
      finished.current = true;
      await sleep(600, timers.current);
      if (!alive.current) return;
      onFinish({
        score: scoreRef.current,
        display: `${scoreRef.current} points`,
        title: 'Out of moves',
        detail: `You scored ${scoreRef.current} points in ${MOVES} swaps.`,
      });
    }
  };

  const tapCell = (i: number) => {
    if (busy || finished.current) return;
    setCursor(null);
    if (sel === null) setSel(i);
    else if (sel === i) setSel(null);
    else if (adjacent(sel, i)) void trySwap(sel, i);
    else setSel(i);
  };

  const onDown = (e: React.PointerEvent) => {
    const t = (e.target as HTMLElement).closest('[data-i]') as HTMLElement | null;
    if (!t) return;
    down.current = { i: Number(t.dataset.i), x: e.clientX, y: e.clientY };
  };
  const onUp = (e: React.PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) {
      tapCell(d.i);
      return;
    }
    const r = Math.floor(d.i / N);
    const c = d.i % N;
    let z = -1;
    if (Math.abs(dx) > Math.abs(dy)) z = dx > 0 ? (c < N - 1 ? d.i + 1 : -1) : c > 0 ? d.i - 1 : -1;
    else z = dy > 0 ? (r < N - 1 ? d.i + N : -1) : r > 0 ? d.i - N : -1;
    if (z >= 0) void trySwap(d.i, z);
  };

  useKeyDown((e) => {
    const dirs: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N };
    if (e.key in dirs) {
      e.preventDefault();
      const cur = cursor ?? sel ?? 27;
      const d = dirs[e.key];
      const r = Math.floor(cur / N);
      const c = cur % N;
      const valid = !((d === -1 && c === 0) || (d === 1 && c === N - 1) || (d === -N && r === 0) || (d === N && r === N - 1));
      if (!valid) return;
      if (sel !== null) void trySwap(sel, sel + d);
      else setCursor(cur + d);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (cursor !== null) {
        setSel(sel === cursor ? null : cursor);
      } else setCursor(27);
    } else if (e.key === 'Escape') setSel(null);
  });

  return (
    <Stack gap={10}>
      <Hud items={[['Score', score], ['Moves', moves], ['Best', best ?? '—']]} />
      <div
        className="ca-grid"
        style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))`, gap: 3, maxWidth: 'min(440px, 56vh)', touchAction: 'none', background: '#fff', border: `2px solid ${C.ink}`, borderRadius: 14, padding: 5 }}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (down.current = null)}
      >
        {board.flat().map((k, i) => (
          <button
            key={i}
            type="button"
            data-i={i}
            className={`ca-tile ${sel === i ? 'ca-sel' : ''} ${gone.has(i) ? 'ca-gone' : ''}`}
            style={{ border: 'none', background: cursor === i ? '#ffe9a3' : (Math.floor(i / N) + i) % 2 ? '#f6f1e8' : '#fffaf1', padding: 3, borderRadius: 8 }}
            aria-label={`${GEM_NAMES[k] ?? 'empty'}, row ${Math.floor(i / N) + 1}, column ${(i % N) + 1}`}
          >
            {k >= 0 && <Gem kind={k} />}
          </button>
        ))}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: GemSwap,
  scoreOrder: 'higher',
  content: {
    intro:
      'Gem Swap is a match-three puzzle on an eight-by-eight board of shapes. Swap two neighbouring gems to line up three or more of the same kind in a row or column, and they vanish; new gems drop in from above.\n\nYou have 25 swaps. Gems falling into place can set off further matches, and those cascades are where the big scores come from.',
    howTo: [
      'Tap a gem, then tap a neighbour above, below, left or right of it to swap them — or simply swipe a gem in a direction.',
      'A swap only counts if it makes a line of three or more; otherwise the gems slide back and no move is used.',
      'Matched gems disappear, the gems above fall, and new ones fill the gaps.',
      'If the board runs out of possible swaps it is reshuffled for you.',
      'The game ends when your 25 swaps are used up.',
    ],
    scoring: 'Each cleared gem is worth 10 points, multiplied by the cascade step: gems cleared by the first match score 10 each, the next chain reaction 20 each, then 30, and so on. Higher is better.',
    why: 'Each gem has its own shape as well as its own colour, so you can scan for patterns by outline alone. With a fixed number of swaps, choosing a match that triggers a cascade beats grabbing the first obvious one.',
    tips: [
      'Make matches near the bottom of the board — more gems fall afterwards, so cascades are more likely.',
      'Lines of four or five clear more gems for the same single swap.',
      'Before swapping, look at what will drop into the gap; you can often line up a second match.',
      'Scan for the shape you need rather than the colour if colours are hard to tell apart.',
    ],
    controls: 'Tap two neighbouring gems or swipe a gem. Keyboard: arrows to move, Space to select, then an arrow to swap.',
  },
});
