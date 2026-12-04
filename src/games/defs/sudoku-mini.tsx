import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C, fmtTime } from '../kit/ui';
import { useInterval, useKeyDown } from '../kit/hooks';
import { conflicts, generate, isComplete, SIZE } from '../logic/sudoku-mini';
import '../styles/puzzle-logic.css';

function SudokuMini({ onFinish, best }: GameProps) {
  const [puzzle] = useState(() => generate(14).puzzle);
  const [grid, setGrid] = useState<number[]>(() => puzzle.slice());
  const [sel, setSel] = useState<number>(() => puzzle.findIndex((v) => v === 0));
  const [solved, setSolved] = useState(false);
  const [, tick] = useState(0);
  const t0 = useRef(performance.now());
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useInterval(() => tick((x) => x + 1), solved ? null : 500);

  const bad = useMemo(() => conflicts(grid), [grid]);
  const given = (i: number) => puzzle[i] !== 0;

  const put = (v: number) => {
    if (solved || sel < 0 || given(sel)) return;
    const next = grid.slice();
    next[sel] = v;
    setGrid(next);
    if (isComplete(next)) {
      setSolved(true);
      if (!ended.current) {
        ended.current = true;
        const secs = Math.max(1, Math.round((performance.now() - t0.current) / 1000));
        timer.current = window.setTimeout(
          () => onFinish({ score: secs, display: `${secs} s`, title: 'Grid complete', detail: `You filled the 6x6 grid in ${fmtTime(secs)}.` }),
          900,
        );
      }
    }
  };

  useKeyDown((e) => {
    if (e.key >= '1' && e.key <= String(SIZE)) put(Number(e.key));
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') put(0);
    else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      const s = sel < 0 ? 0 : sel;
      const r = Math.floor(s / SIZE);
      const c = s % SIZE;
      const nr = e.key === 'ArrowUp' ? (r + SIZE - 1) % SIZE : e.key === 'ArrowDown' ? (r + 1) % SIZE : r;
      const nc = e.key === 'ArrowLeft' ? (c + SIZE - 1) % SIZE : e.key === 'ArrowRight' ? (c + 1) % SIZE : c;
      setSel(nr * SIZE + nc);
    }
  });

  const secs = Math.floor((performance.now() - t0.current) / 1000);
  const selVal = sel >= 0 ? grid[sel] : 0;
  const filled = grid.filter((v) => v).length;
  return (
    <Stack gap={12}>
      <Hud items={[['Time', fmtTime(secs)], ['Filled', `${filled} / 36`], ['Best', best ? fmtTime(best) : '—']]} />
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`, gap: 0, maxWidth: 380, border: `3px solid ${C.ink}`, borderRadius: 10, overflow: 'hidden', background: C.ink }}>
        {grid.map((v, i) => {
          const r = Math.floor(i / SIZE);
          const c = i % SIZE;
          const isSel = i === sel;
          const same = v && v === selVal && !isSel;
          const isBad = bad.has(i);
          return (
            <button
              key={i}
              type="button"
              className="pl-cell"
              onPointerDown={(e) => {
                e.preventDefault();
                setSel(i);
              }}
              aria-label={`Row ${r + 1} column ${c + 1}: ${v || 'empty'}${given(i) ? ', given' : ''}`}
              style={{
                borderRadius: 0,
                boxShadow: isSel ? `inset 0 0 0 3px ${C.violet}` : 'none',
                background: isBad ? '#FFE0DA' : isSel ? '#EEE9FF' : same ? '#F3EFFF' : solved ? '#E3FAF2' : '#fff',
                color: isBad ? C.bad : given(i) ? C.ink : C.violet,
                fontWeight: given(i) ? 800 : 700,
                borderRight: c === 2 ? `3px solid ${C.ink}` : c < SIZE - 1 ? '1px solid #d8d0c4' : 'none',
                borderBottom: r % 2 === 1 && r < SIZE - 1 ? `3px solid ${C.ink}` : r < SIZE - 1 ? '1px solid #d8d0c4' : 'none',
              }}
            >
              {v || ''}
            </button>
          );
        })}
      </div>
      <div className="pl-grid" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', maxWidth: 380, gap: 6 }}>
        {[1, 2, 3, 4, 5, 6].map((v) => (
          <button key={v} type="button" className="pl-key" style={{ minWidth: 0 }} onClick={() => put(v)} disabled={solved}>
            {v}
          </button>
        ))}
        <button type="button" className="pl-key" style={{ minWidth: 0, fontSize: 15 }} onClick={() => put(0)} disabled={solved} aria-label="Erase">
          Del
        </button>
      </div>
      <Feedback kind={solved ? 'ok' : bad.size ? 'bad' : 'info'}>
        {solved ? 'Solved!' : bad.size ? 'Red numbers clash with another in the same row, column or box.' : 'Each row, column and 2x3 box needs 1–6 once.'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: SudokuMini,
  scoreOrder: 'lower',
  content: {
    intro:
      'Mini Sudoku is a six-by-six number placement puzzle. Fill the grid so that every row, every column and every 2x3 box contains the numbers 1 to 6 exactly once.\n\nEach puzzle is generated fresh and checked by a solver to make sure it has one, and only one, solution — so it can always be finished by reasoning, without guessing.',
    howTo: [
      'Tap an empty square to select it.',
      'Tap a number on the pad (or press 1–6) to write it in. Del or Backspace clears the square.',
      'Bold numbers are given and cannot be changed.',
      'Any number that clashes with another in its row, column or box turns red.',
      'The puzzle ends as soon as the grid is full with no clashes.',
    ],
    scoring: 'Your score is the time taken in seconds. Lower is better.',
    why: 'The smaller grid keeps the rules exactly the same as a full-size sudoku but makes a puzzle short enough for a coffee break. You still need the core techniques: spotting the only place a number can go, and the only number a square can hold.',
    tips: [
      'Selecting a square highlights every matching number, which makes it easy to see where a digit is still missing.',
      'Boxes are two rows tall and three columns wide — check them as carefully as rows and columns.',
      'Look for a row or column with five numbers filled; the last one is free.',
      'For each number, scan the boxes: if only one square in a box can take it, write it in.',
    ],
    controls: 'Tap a square, then tap a number. Keyboard: arrow keys move, 1–6 to enter, Backspace or 0 to clear.',
  },
});
