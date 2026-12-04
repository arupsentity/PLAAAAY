import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C, fmtTime } from '../kit/ui';
import { useInterval } from '../kit/hooks';
import '../styles/puzzle-logic.css';

const SIZES = [5, 6, 8];

const attacks = (a: number, b: number, n: number) => {
  const ar = Math.floor(a / n);
  const ac = a % n;
  const br = Math.floor(b / n);
  const bc = b % n;
  return ar === br || ac === bc || Math.abs(ar - br) === Math.abs(ac - bc);
};

function Crown({ colour }: { colour: string }) {
  return (
    <svg viewBox="0 0 24 24" width="64%" height="64%" aria-hidden="true">
      <path d="M3 8 L7 13 L12 5 L17 13 L21 8 L19 19 H5 Z" fill={colour} stroke="#fff" strokeWidth={1.2} strokeLinejoin="round" />
      <circle cx={12} cy={4} r={1.8} fill={colour} />
    </svg>
  );
}

function QueensQuest({ onFinish, best }: GameProps) {
  const [level, setLevel] = useState(0);
  const [queens, setQueens] = useState<number[]>([]);
  const [cleared, setCleared] = useState(false);
  const [, tick] = useState(0);
  const t0 = useRef(performance.now());
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useInterval(() => tick((x) => x + 1), ended.current ? null : 500);

  const n = SIZES[level];
  const clashing = useMemo(() => new Set(queens.filter((q) => queens.some((o) => o !== q && attacks(q, o, n)))), [queens, n]);
  const attacked = useMemo(() => {
    const s = new Set<number>();
    for (let i = 0; i < n * n; i++) if (queens.some((q) => q !== i && attacks(q, i, n))) s.add(i);
    return s;
  }, [queens, n]);

  const tap = (i: number) => {
    if (cleared) return;
    const next = queens.includes(i) ? queens.filter((q) => q !== i) : [...queens, i];
    setQueens(next);
    const ok = next.length === n && next.every((q) => next.every((o) => o === q || !attacks(q, o, n)));
    if (!ok) return;
    setCleared(true);
    if (level === SIZES.length - 1) {
      if (!ended.current) {
        ended.current = true;
        const secs = Math.max(1, Math.round((performance.now() - t0.current) / 1000));
        timer.current = window.setTimeout(
          () => onFinish({ score: secs, display: `${secs} s`, title: 'All boards solved', detail: `You placed 5, 6 and 8 peaceful queens in ${fmtTime(secs)} in total.` }),
          1000,
        );
      }
    } else {
      timer.current = window.setTimeout(() => {
        setLevel(level + 1);
        setQueens([]);
        setCleared(false);
      }, 1100);
    }
  };

  const secs = Math.floor((performance.now() - t0.current) / 1000);
  return (
    <Stack gap={12}>
      <Hud items={[['Board', `${n}x${n}`], ['Queens', `${queens.length} / ${n}`], ['Time', fmtTime(secs)], ['Best', best ? fmtTime(best) : '—']]} />
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: 0, maxWidth: 400, borderRadius: 10, overflow: 'hidden', boxShadow: `0 0 0 3px ${C.ink}` }}>
        {Array.from({ length: n * n }, (_, i) => {
          const r = Math.floor(i / n);
          const c = i % n;
          const dark = (r + c) % 2 === 1;
          const hasQ = queens.includes(i);
          const bad = clashing.has(i);
          const hit = !hasQ && attacked.has(i);
          return (
            <button
              key={`${level}-${i}`}
              type="button"
              className="pl-cell"
              onClick={() => tap(i)}
              aria-label={`Row ${r + 1} column ${c + 1}${hasQ ? ', queen' : ''}${bad ? ', under attack' : hit ? ', attacked' : ''}`}
              style={{
                borderRadius: 0,
                boxShadow: 'none',
                background: bad ? '#FFB8AD' : cleared && hasQ ? '#BFF0DD' : dark ? '#D9C7AE' : '#F7EEDF',
              }}
            >
              {hit && <span style={{ position: 'absolute', inset: 0, background: 'rgba(122,92,255,0.22)' }} />}
              {hasQ && <Crown colour={bad ? C.bad : C.ink} />}
            </button>
          );
        })}
      </div>
      <Feedback kind={cleared ? 'ok' : clashing.size ? 'bad' : 'info'}>
        {cleared
          ? level === SIZES.length - 1
            ? 'All three boards solved!'
            : 'Solved! Next board coming up.'
          : clashing.size
            ? 'Red queens can attack each other.'
            : `Place ${n} queens so that no two share a row, column or diagonal.`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: QueensQuest,
  scoreOrder: 'lower',
  content: {
    intro:
      'Queens Quest is the classic queens placement puzzle on three boards of growing size. A chess queen attacks along its row, its column and both diagonals; place one queen per row so that none of them can attack another.\n\nSolve a 5x5 board with five queens, a 6x6 with six, and finally the full 8x8 with eight.',
    howTo: [
      'Tap a square to place a queen; tap it again to remove it.',
      'Squares any queen can reach are shaded, so you can see where the next queen cannot go.',
      'Queens that attack each other turn red.',
      'Place the full set of queens with no red to clear the board and move to the next one.',
    ],
    scoring: 'Your score is the total time in seconds across all three boards. Lower is better.',
    why: 'Each queen rules out a large web of squares, and the boards get crowded fast. Solving them means backtracking sensibly — spotting early which placement left a row with no safe square.',
    tips: [
      'You need exactly one queen in every row and every column, so work row by row.',
      'Queens in neighbouring rows must be at least two columns apart (a knight’s move pattern works well).',
      'If a row has no unshaded square left, move the most recent queen rather than starting over.',
      'On the 6x6 board, avoid the corners — the solutions keep them empty.',
    ],
    controls: 'Tap or click a square to place or remove a queen.',
  },
});
