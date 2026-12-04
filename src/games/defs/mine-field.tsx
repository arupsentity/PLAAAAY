import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C, fmtTime } from '../kit/ui';
import { useInterval, useKeyDown } from '../kit/hooks';
import { MINES, SIZE, allSafeRevealed, around, layMines, reveal } from '../logic/mine-field';
import '../styles/puzzle-logic.css';

const LOSS_SCORE = 9999;
const NUM_COLOURS = ['', '#2F7BFF', '#14A866', '#E5402E', '#5B3CC4', '#B5361F', '#18B6C9', '#17133A', '#6B6787'];
const LONG_PRESS = 420;

function Flag() {
  return (
    <svg viewBox="0 0 20 20" width="58%" height="58%" aria-hidden="true">
      <path d="M6 3 V17" stroke={C.ink} strokeWidth={2} strokeLinecap="round" />
      <path d="M7 3 L16 6.5 L7 10 Z" fill={C.coral} />
    </svg>
  );
}
function Mine() {
  return (
    <svg viewBox="0 0 20 20" width="60%" height="60%" aria-hidden="true">
      <path d="M10 2 V18 M2 10 H18 M4.5 4.5 L15.5 15.5 M15.5 4.5 L4.5 15.5" stroke={C.ink} strokeWidth={1.8} strokeLinecap="round" />
      <circle cx={10} cy={10} r={5.5} fill={C.ink} />
      <circle cx={8} cy={8} r={1.5} fill="#fff" />
    </svg>
  );
}

function MineField({ onFinish, best }: GameProps) {
  const total = SIZE * SIZE;
  const [field, setField] = useState<{ mines: boolean[]; counts: number[] } | null>(null);
  const [revealed, setRevealed] = useState<boolean[]>(() => Array(total).fill(false));
  const [flags, setFlags] = useState<boolean[]>(() => Array(total).fill(false));
  const [mode, setMode] = useState<'dig' | 'flag'>('dig');
  const [state, setState] = useState<'play' | 'won' | 'lost'>('play');
  const [boom, setBoom] = useState(-1);
  const [final, setFinal] = useState<number | null>(null);
  const [, tick] = useState(0);
  const t0 = useRef(0);
  const timer = useRef<number>();
  const press = useRef<{ id: number; i: number; fired: boolean } | null>(null);
  const ended = useRef(false);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (press.current) window.clearTimeout(press.current.id);
    },
    [],
  );
  useInterval(() => tick((x) => x + 1), field && state === 'play' ? 500 : null);

  const secsNow = () => (field ? Math.max(1, Math.round((performance.now() - t0.current) / 1000)) : 0);

  const finishWin = () => {
    setState('won');
    if (ended.current) return;
    ended.current = true;
    const s = secsNow();
    setFinal(s);
    timer.current = window.setTimeout(() => onFinish({ score: s, display: `${s} s`, title: 'Field cleared', detail: `You found every safe square in ${fmtTime(s)} without touching a mine.` }), 1100);
  };
  const finishLoss = (i: number, rev: boolean[], mines: boolean[]) => {
    setBoom(i);
    setState('lost');
    setFinal(secsNow());
    if (ended.current) return;
    ended.current = true;
    const safeOpen = rev.filter((r, k) => r && !mines[k]).length;
    timer.current = window.setTimeout(
      () => onFinish({ score: LOSS_SCORE, display: 'Boom', title: 'Boom', detail: `You hit a mine after clearing ${safeOpen} of ${total - MINES} safe squares.` }),
      1800,
    );
  };

  const toggleFlag = (i: number) => {
    if (state !== 'play' || revealed[i]) return;
    const f = flags.slice();
    f[i] = !f[i];
    setFlags(f);
  };

  const dig = (i: number) => {
    if (state !== 'play' || flags[i]) return;
    let fld = field;
    if (!fld) {
      fld = layMines(i);
      setField(fld);
      t0.current = performance.now();
    }
    const { mines, counts } = fld;
    let targets = [i];
    if (revealed[i]) {
      // Chord: tapping a number whose flags are all placed opens the rest of its neighbours.
      const nb = around(i);
      if (counts[i] === 0 || nb.filter((k) => flags[k]).length !== counts[i]) return;
      targets = nb.filter((k) => !flags[k] && !revealed[k]);
      if (!targets.length) return;
    }
    let rev = revealed;
    for (const t of targets) {
      rev = reveal(rev, flags, counts, mines, t);
      if (mines[t]) {
        const all = rev.map((r, k) => r || mines[k]);
        setRevealed(all);
        finishLoss(t, rev, mines);
        return;
      }
    }
    setRevealed(rev);
    if (allSafeRevealed(rev, mines)) finishWin();
  };

  const act = (i: number) => (mode === 'flag' && !revealed[i] ? toggleFlag(i) : dig(i));

  useKeyDown((e) => {
    if (e.key === 'f' || e.key === 'F') setMode((m) => (m === 'dig' ? 'flag' : 'dig'));
  });

  const flagsUsed = flags.filter(Boolean).length;
  const secs = field ? Math.floor((performance.now() - t0.current) / 1000) : 0;
  return (
    <Stack gap={10}>
      <Hud items={[['Mines', MINES - flagsUsed], ['Time', fmtTime(final ?? secs)], ['Best', best && best < LOSS_SCORE ? fmtTime(best) : '—']]} />
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`, gap: 3, maxWidth: 420 }} onContextMenu={(e) => e.preventDefault()}>
        {revealed.map((r, i) => {
          const isMine = field?.mines[i];
          const n = field?.counts[i] ?? 0;
          const wrongFlag = state === 'lost' && flags[i] && !isMine;
          return (
            <button
              key={i}
              type="button"
              className="pl-cell"
              aria-label={`Square ${Math.floor(i / SIZE) + 1}-${(i % SIZE) + 1}: ${r ? (isMine ? 'mine' : n || 'clear') : flags[i] ? 'flagged' : 'hidden'}`}
              style={{
                borderRadius: 5,
                fontSize: 'clamp(13px, 4.2vw, 22px)',
                background: i === boom ? C.bad : r ? (isMine ? '#FFD7D0' : '#FFF8EE') : wrongFlag ? '#FFE6E2' : '#B9A8F5',
                boxShadow: r ? 'inset 0 0 0 1px #E8E1D6' : 'inset 0 -3px 0 rgba(23,19,58,0.25)',
                color: NUM_COLOURS[n],
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                // Some touch browsers fire contextmenu on long-press too: never toggle twice.
                const p = press.current;
                if (p && p.i === i) {
                  if (p.fired) return;
                  window.clearTimeout(p.id);
                  p.fired = true;
                }
                toggleFlag(i);
              }}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                if (press.current) window.clearTimeout(press.current.id);
                const rec = { id: 0, i, fired: false };
                rec.id = window.setTimeout(() => {
                  rec.fired = true;
                  toggleFlag(i);
                }, LONG_PRESS);
                press.current = rec;
              }}
              onPointerUp={(e) => {
                if (e.button !== 0) return;
                const p = press.current;
                press.current = null;
                if (!p || p.i !== i) return;
                window.clearTimeout(p.id);
                if (!p.fired) act(i);
              }}
              onPointerLeave={() => {
                if (press.current && press.current.i === i) {
                  window.clearTimeout(press.current.id);
                  press.current = null;
                }
              }}
              onPointerCancel={() => {
                if (press.current) window.clearTimeout(press.current.id);
                press.current = null;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  act(i);
                }
              }}
            >
              {r ? isMine ? <Mine /> : n || '' : flags[i] ? <Flag /> : ''}
            </button>
          );
        })}
      </div>
      <div className="pl-toggle" role="group" aria-label="Tap mode">
        <button type="button" className={mode === 'dig' ? 'pl-on' : ''} onClick={() => setMode('dig')}>
          Dig
        </button>
        <button type="button" className={mode === 'flag' ? 'pl-on' : ''} onClick={() => setMode('flag')}>
          Flag
        </button>
      </div>
      <Feedback kind={state === 'won' ? 'ok' : state === 'lost' ? 'bad' : 'info'}>
        {state === 'won' ? 'Field cleared!' : state === 'lost' ? 'Boom! That was a mine.' : field ? 'Long-press or right-click also places a flag.' : 'Tap any square to start — the first dig is always safe.'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: MineField,
  scoreOrder: 'lower',
  content: {
    intro:
      'Mine Field hides ten mines in a nine-by-nine grid. Uncover every square that does not contain a mine, using the numbers as clues.\n\nEach uncovered number tells you how many of the eight surrounding squares hold a mine. Your first dig is always safe and always opens up a patch of the board.',
    howTo: [
      'Tap any square to start. A blank area opens up with numbers around its edge.',
      'A number shows how many mines touch that square, including diagonally.',
      'Mark squares you know are mines with a flag: switch to Flag mode, long-press, or right-click.',
      'Tapping a number whose mines are all flagged opens its remaining neighbours.',
      'Uncover every safe square to win. Uncover a mine and the game ends.',
    ],
    scoring: 'Your score is the time in seconds to clear the field. Lower is better. Hitting a mine ends the run without a time.',
    why: 'Most of the board can be solved by pure logic, by comparing what neighbouring numbers say about the squares they share. Speed comes from recognising common patterns instantly, while the occasional forced guess keeps it tense.',
    tips: [
      'A 1 touching exactly one hidden square means that square is a mine.',
      'If a number already has that many flags around it, every other neighbour is safe.',
      'Look for the 1-2-1 pattern along a wall: the mines sit beside the two 1s, not beside the 2.',
      'Flagging is optional, but it makes chord-opening much faster.',
    ],
    controls: 'Tap or click to dig. Flag with Flag mode, a long-press, or right-click. Keyboard: F toggles Dig/Flag; Tab and Enter work on squares.',
  },
});
