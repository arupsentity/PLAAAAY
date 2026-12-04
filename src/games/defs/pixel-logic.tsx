import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C, fmtTime } from '../kit/ui';
import { useInterval, useKeyDown } from '../kit/hooks';
import { cluesOf, colsOf, generate, lineSatisfied, rowsOf, satisfies } from '../logic/pixel-logic';
import '../styles/puzzle-logic.css';

const SIZES = [5, 7];
type Cell = 0 | 1 | 2; // empty, filled, marked

type Level = { n: number; rows: number[][]; cols: number[][] };
const makeLevel = (k: number): Level => {
  const n = SIZES[k];
  const c = cluesOf(generate(n), n);
  return { n, rows: c.rows, cols: c.cols };
};

function PixelLogic({ onFinish, best }: GameProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [lv, setLv] = useState<Level>(() => makeLevel(0));
  const [cells, setCells] = useState<Cell[]>(() => Array(SIZES[0] * SIZES[0]).fill(0));
  const [mark, setMark] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [, tick] = useState(0);
  const t0 = useRef(performance.now());
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useInterval(() => tick((x) => x + 1), ended.current ? null : 500);

  const n = lv.n;
  const filled = useMemo(() => cells.map((c) => c === 1), [cells]);
  const rowOk = useMemo(() => rowsOf(filled, n).map((l, i) => lineSatisfied(l, lv.rows[i])), [filled, n, lv]);
  const colOk = useMemo(() => colsOf(filled, n).map((l, i) => lineSatisfied(l, lv.cols[i])), [filled, n, lv]);

  const tap = (i: number) => {
    if (cleared) return;
    const next = cells.slice();
    if (mark) next[i] = next[i] === 2 ? 0 : next[i] === 0 ? 2 : next[i];
    else next[i] = next[i] === 1 ? 0 : 1;
    setCells(next);
    const f = next.map((c) => c === 1);
    if (satisfies(f, n, lv.rows, lv.cols)) {
      setCleared(true);
      if (levelIdx === SIZES.length - 1) {
        if (!ended.current) {
          ended.current = true;
          const secs = Math.max(1, Math.round((performance.now() - t0.current) / 1000));
          timer.current = window.setTimeout(
            () => onFinish({ score: secs, display: `${secs} s`, title: 'Pictures complete', detail: `You solved the 5x5 and 7x7 grids in ${fmtTime(secs)}.` }),
            1000,
          );
        }
      } else {
        timer.current = window.setTimeout(() => {
          const k = levelIdx + 1;
          setLevelIdx(k);
          setLv(makeLevel(k));
          setCells(Array(SIZES[k] * SIZES[k]).fill(0));
          setCleared(false);
        }, 1100);
      }
    }
  };

  useKeyDown((e) => {
    if (e.key === 'x' || e.key === 'X' || e.key === 'm' || e.key === 'M') setMark((m) => !m);
  });

  const secs = Math.floor((performance.now() - t0.current) / 1000);
  const maxColClue = Math.max(...lv.cols.map((c) => c.length));
  return (
    <Stack gap={12}>
      <Hud items={[['Grid', `${levelIdx + 1} / ${SIZES.length}`], ['Time', fmtTime(secs)], ['Best', best ? fmtTime(best) : '—']]} />
      <div
        className="pl-grid"
        style={{ gridTemplateColumns: `minmax(0, ${n === 7 ? 1.5 : 1.3}fr) repeat(${n}, minmax(0, 1fr))`, gap: 3, maxWidth: n === 7 ? 440 : 380 }}
      >
        <div />
        {lv.cols.map((c, j) => (
          <div key={`c${j}`} className={`pl-clue ${colOk[j] ? 'pl-done' : ''}`} style={{ flexDirection: 'column', minHeight: `${maxColClue * 1.15}em`, justifyContent: 'flex-end' }}>
            {c.map((v, k) => (
              <span key={k}>{v}</span>
            ))}
          </div>
        ))}
        {Array.from({ length: n }, (_, r) => [
          <div key={`r${r}`} className={`pl-clue ${rowOk[r] ? 'pl-done' : ''}`} style={{ alignItems: 'center', justifyContent: 'flex-end', gap: 5, paddingRight: 4 }}>
            {lv.rows[r].map((v, k) => (
              <span key={k}>{v}</span>
            ))}
          </div>,
          ...Array.from({ length: n }, (_, c) => {
            const i = r * n + c;
            const v = cells[i];
            return (
              <button
                key={i}
                type="button"
                className="pl-cell"
                style={{
                  borderRadius: 4,
                  background: v === 1 ? (cleared ? C.violet : C.ink) : '#fff',
                  color: C.muted,
                  boxShadow: v === 1 ? 'none' : 'inset 0 0 0 1px #d8d0c4',
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  tap(i);
                }}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(i))}
                aria-label={`Row ${r + 1} column ${c + 1}: ${v === 1 ? 'filled' : v === 2 ? 'marked empty' : 'empty'}`}
              >
                {v === 2 ? '×' : ''}
              </button>
            );
          }),
        ])}
      </div>
      <div className="pl-toggle" role="group" aria-label="Tap mode">
        <button type="button" className={!mark ? 'pl-on' : ''} onClick={() => setMark(false)}>
          Fill
        </button>
        <button type="button" className={mark ? 'pl-on' : ''} onClick={() => setMark(true)}>
          Mark ×
        </button>
      </div>
      <Feedback kind={cleared ? 'ok' : 'info'}>{cleared ? (levelIdx === SIZES.length - 1 ? 'Solved!' : 'Solved! Now a 7x7 grid.') : 'Numbers show the runs of filled squares in each line.'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PixelLogic,
  scoreOrder: 'lower',
  content: {
    intro:
      'Pixel Logic is a picture-by-numbers grid puzzle. The numbers beside each row and above each column tell you the lengths of the blocks of filled squares in that line, in order, with at least one gap between blocks.\n\nUse the clues to work out which squares to fill. You solve a 5x5 grid first and then a 7x7 grid.',
    howTo: [
      'Read a clue such as "2 1": that line has a block of two filled squares, a gap, then a single filled square.',
      'In Fill mode, tap a square to fill it; tap again to clear it.',
      'Switch to Mark mode to put an × on squares you know are empty — marks are just notes.',
      'A clue turns pale when its line matches. Satisfy every row and column to finish the grid.',
    ],
    scoring: 'Your score is the total time in seconds for both grids. Lower is better. Any filling that matches all the clues counts as solved.',
    why: 'Each clue only describes one line, but rows and columns cross, so every square you settle feeds information into another line. The fun is in squeezing certainty out of clues that look vague on their own.',
    tips: [
      'Start with big numbers: in a 5-wide row, a clue of 4 must cover the middle three squares wherever it sits.',
      'Add up a clue plus its gaps — "2 2" in a row of 5 needs exactly 5 squares, so it fits only one way.',
      'Mark squares you know are empty; they often decide the neighbouring column.',
      'Lines with a clue of 1 or a short single block are best left until the crossings have done their work.',
    ],
    controls: 'Tap or click squares. Use the Fill / Mark buttons to switch mode. Keyboard: X toggles mark mode; Tab and Enter work on squares.',
  },
});
