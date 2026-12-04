import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C, fmtTime } from '../kit/ui';
import { useInterval } from '../kit/hooks';
import { SIZE, conflicts, generate, isSolved } from '../logic/binary-grid';
import '../styles/puzzle-logic.css';

function BinaryGrid({ onFinish, best }: GameProps) {
  const [puzzle] = useState(() => generate().puzzle);
  const [grid, setGrid] = useState<number[]>(() => puzzle.slice());
  const [solved, setSolved] = useState(false);
  const [, tick] = useState(0);
  const t0 = useRef(performance.now());
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useInterval(() => tick((x) => x + 1), solved ? null : 500);

  const bad = useMemo(() => conflicts(grid), [grid]);

  const tap = (i: number) => {
    if (solved || puzzle[i] >= 0) return;
    const next = grid.slice();
    next[i] = next[i] === -1 ? 0 : next[i] === 0 ? 1 : -1;
    setGrid(next);
    if (isSolved(next)) {
      setSolved(true);
      if (!ended.current) {
        ended.current = true;
        const secs = Math.max(1, Math.round((performance.now() - t0.current) / 1000));
        timer.current = window.setTimeout(() => onFinish({ score: secs, display: `${secs} s`, title: 'Grid balanced', detail: `You completed the binary grid in ${fmtTime(secs)}.` }), 900);
      }
    }
  };

  const secs = Math.floor((performance.now() - t0.current) / 1000);
  const filled = grid.filter((v) => v >= 0).length;
  return (
    <Stack gap={12}>
      <Hud items={[['Time', fmtTime(secs)], ['Filled', `${filled} / ${SIZE * SIZE}`], ['Best', best ? fmtTime(best) : '—']]} />
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`, maxWidth: 380, gap: 5 }}>
        {grid.map((v, i) => {
          const given = puzzle[i] >= 0;
          const isBad = bad.has(i);
          return (
            <button
              key={i}
              type="button"
              className="pl-cell"
              onPointerDown={(e) => {
                e.preventDefault();
                tap(i);
              }}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(i))}
              aria-label={`Row ${Math.floor(i / SIZE) + 1} column ${(i % SIZE) + 1}: ${v < 0 ? 'empty' : v}${given ? ', given' : ''}`}
              style={{
                borderRadius: 10,
                background: isBad ? '#FFE0DA' : v === 0 ? (given ? '#2B2650' : '#4A3F8F') : v === 1 ? (given ? '#E6A800' : C.sun) : '#fff',
                color: isBad ? C.bad : v === 0 ? '#fff' : C.ink,
                boxShadow: isBad ? `inset 0 0 0 3px ${C.bad}` : v < 0 ? 'inset 0 0 0 2px #E8E1D6' : solved ? `0 0 0 2px ${C.ok}` : 'none',
                fontSize: 'clamp(18px, 6vw, 30px)',
                cursor: given ? 'default' : 'pointer',
              }}
            >
              {v < 0 ? '' : v}
              {given && <span style={{ position: 'absolute', top: 5, left: 5, width: 5, height: 5, borderRadius: 3, background: v === 0 ? '#fff8' : '#17133A66' }} />}
            </button>
          );
        })}
      </div>
      <Feedback kind={solved ? 'ok' : bad.size ? 'bad' : 'info'}>
        {solved
          ? 'Solved!'
          : bad.size
            ? 'Red squares break a rule: three in a row, more than three of a digit, or two identical lines.'
            : 'Tap a square to cycle: empty → 0 → 1 → empty.'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: BinaryGrid,
  scoreOrder: 'lower',
  content: {
    intro:
      'Binary Grid is a six-by-six logic puzzle using only 0s and 1s. Some squares are filled in for you; complete the rest so the grid follows three simple rules.\n\nNo more than two of the same digit may sit next to each other in a row or column, every row and column has exactly three 0s and three 1s, and no two rows (or two columns) may be identical. Each puzzle is checked by a solver to have exactly one answer.',
    howTo: [
      'Tap an empty square to place a 0; tap again for a 1; a third tap clears it.',
      'Squares with a small dot are given and cannot be changed.',
      'Avoid three equal digits in a line, keep three of each digit per row and column, and make every row and every column different.',
      'Squares that break a rule turn red.',
      'Fill the whole grid with no red squares to finish.',
    ],
    scoring: 'Your score is the time taken in seconds. Lower is better.',
    why: 'The rules are tiny, but they combine into strong deductions: two equal digits side by side force their neighbours, and a row with three of one digit is instantly settled. It is a tidy exercise in chaining small certain steps.',
    tips: [
      'Two equal digits next to each other? Both squares either side must be the other digit.',
      'A gap between two equal digits (like 1 _ 1) must be filled with the opposite digit.',
      'Once a row has three 0s, every remaining square in it is a 1 — and the same for columns.',
      'Use the uniqueness rule late: if two rows are nearly identical, the last empty squares must differ.',
    ],
    controls: 'Tap or click squares to cycle their value. Keyboard: Tab to a square, then Enter or Space.',
  },
});
