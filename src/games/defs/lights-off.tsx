import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { allOff, generate, press } from '../logic/lights-off';
import '../styles/puzzle-logic.css';

const N = 5;
const PRESSES = [3, 6, 10];

function LightsOff({ onFinish, best }: GameProps) {
  const [level, setLevel] = useState(0);
  const [board, setBoard] = useState<boolean[]>(() => generate(PRESSES[0], N).board);
  const [moves, setMoves] = useState(0);
  const [levelMoves, setLevelMoves] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [last, setLast] = useState(-1);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const tap = (i: number) => {
    if (cleared) return;
    const nb = press(board, i, N);
    const m = moves + 1;
    setBoard(nb);
    setMoves(m);
    setLevelMoves((x) => x + 1);
    setLast(i);
    if (allOff(nb)) {
      setCleared(true);
      if (level === PRESSES.length - 1) {
        if (!ended.current) {
          ended.current = true;
          timer.current = window.setTimeout(
            () => onFinish({ score: m, display: `${m} moves`, title: 'All lights out', detail: `You cleared all three boards in ${m} presses in total.` }),
            900,
          );
        }
      } else {
        timer.current = window.setTimeout(() => {
          const nl = level + 1;
          setLevel(nl);
          setBoard(generate(PRESSES[nl], N).board);
          setLevelMoves(0);
          setLast(-1);
          setCleared(false);
        }, 1000);
      }
    }
  };

  const lit = board.filter(Boolean).length;
  return (
    <Stack>
      <Hud items={[['Level', `${level + 1} / ${PRESSES.length}`], ['Moves', moves], ['Lit', lit], ['Best', best ?? '—']]} />
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))`, maxWidth: 380 }}>
        {board.map((on, i) => (
          <button
            key={i}
            type="button"
            className={`pl-cell ${i === last ? 'pl-pop' : ''}`}
            onPointerDown={(e) => {
              e.preventDefault();
              tap(i);
            }}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(i))}
            aria-label={`Light ${Math.floor(i / N) + 1}-${(i % N) + 1} ${on ? 'on' : 'off'}`}
            aria-pressed={on}
            style={{
              background: on ? C.sun : '#2B2650',
              boxShadow: on ? `0 0 14px ${C.sun}aa, inset 0 0 0 2px #fff6` : 'inset 0 0 0 2px #3a3466',
            }}
          />
        ))}
      </div>
      <Feedback kind={cleared ? 'ok' : 'info'}>
        {cleared ? (level === PRESSES.length - 1 ? 'Final board cleared!' : 'Board cleared — next level coming up.') : `This board: ${levelMoves} presses so far.`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: LightsOff,
  scoreOrder: 'lower',
  content: {
    intro:
      'Lights Off is a five-by-five panel of lamps. Pressing a lamp flips it and the four lamps directly above, below, left and right of it, so every press changes a little cross shape.\n\nTurn every lamp off to clear the board. There are three boards in a run, each one built from more hidden presses than the last.',
    howTo: [
      'Look at the pattern of lit lamps.',
      'Tap a lamp to flip it and its up, down, left and right neighbours.',
      'Keep going until every lamp is dark.',
      'Clear three boards in a row to finish the run.',
    ],
    scoring: 'Your score is the total number of presses across all three boards. Lower is better.',
    why: 'Each press is its own undo: pressing the same lamp twice puts everything back, and the order of presses never matters. Once you notice that, the puzzle turns from trial and error into working out which set of lamps to press.',
    tips: [
      'Pressing a lamp twice cancels out, so never press the same lamp twice on purpose.',
      'Try "chasing": for each lit lamp in a row, press the lamp directly below it. This pushes all the light to the bottom row.',
      'Lone lit lamps in the middle of a cross shape are a giveaway — the hidden press was probably right there.',
      'The first board was made with only three presses, so look for three crosses.',
    ],
    controls: 'Tap or click a lamp. Keyboard: Tab to a lamp, then Enter or Space.',
  },
});
