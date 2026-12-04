import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Board } from '../kit/ui';
import { sample, range } from '../kit/rng';
import '../styles/brain-memory.css';

const START = 4;
const MAX_N = 25;
const LIVES = 3;
type Phase = 'study' | 'hidden' | 'cleared' | 'reveal';

const colsFor = (n: number) => (n <= 8 ? 4 : n <= 15 ? 5 : 6);

/** cells[k] = grid index holding number k+1 */
function makeLayout(n: number) {
  const cols = colsFor(n);
  return { cols, cells: sample(range(cols * cols), n) };
}

function HiddenNumbers({ onFinish, best }: GameProps) {
  const [n, setN] = useState(START);
  const [layout, setLayout] = useState(() => makeLayout(START));
  const [phase, setPhase] = useState<Phase>('study');
  const [next, setNext] = useState(1);
  const [wrong, setWrong] = useState<number | null>(null);
  const [lives, setLives] = useState(LIVES);
  const [cleared, setCleared] = useState(0);
  const livesRef = useRef(LIVES);
  const clearedRef = useRef(0);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  useEffect(() => {
    if (phase !== 'cleared' && phase !== 'reveal') return;
    const id = window.setTimeout(
      () => {
        if (done.current) return;
        const all = phase === 'cleared' && n >= MAX_N;
        if (livesRef.current <= 0 || all) {
          done.current = true;
          const s = clearedRef.current;
          finRef.current({
            score: s,
            display: `${s} numbers`,
            title: all ? 'Full board cleared' : 'Out of lives',
            detail: all ? `You cleared every board up to ${MAX_N} numbers.` : s > 0 ? `The most numbers you tapped from memory in one board was ${s}.` : 'No board cleared this time. Take your time studying before you tap 1.',
          });
          return;
        }
        const nn = phase === 'cleared' ? n + 1 : n;
        setN(nn);
        setLayout(makeLayout(nn));
        setNext(1);
        setWrong(null);
        setPhase('study');
      },
      phase === 'cleared' ? 700 : 1800,
    );
    return () => window.clearTimeout(id);
  }, [phase, n]);

  const tap = (cell: number) => {
    if (phase !== 'study' && phase !== 'hidden') return;
    const num = layout.cells.indexOf(cell) + 1; // 0 = empty
    if (num === next) {
      if (phase === 'study') setPhase('hidden');
      const nx = next + 1;
      setNext(nx);
      if (num === n) {
        clearedRef.current = Math.max(clearedRef.current, n);
        setCleared(clearedRef.current);
        setPhase('cleared');
      }
    } else if (phase === 'hidden') {
      livesRef.current--;
      setLives(livesRef.current);
      setWrong(cell);
      setPhase('reveal');
    }
    // In the study phase, taps other than 1 are ignored.
  };

  const { cols, cells } = layout;
  return (
    <Stack>
      <Hud items={[['Numbers', n], ['Lives', lives], ['Cleared', cleared], ['Best', best ?? '—']]} />
      <Board cols={cols} gap={cols >= 6 ? 5 : 7} style={{ maxWidth: 'min(400px, 54vh)', width: '100%' }}>
        {range(cols * cols).map((i) => {
          const num = cells.indexOf(i) + 1;
          let cls = '';
          let text = '';
          if (num) {
            if (num < next) cls = 'okfill';
            if (phase === 'study' || num < next || phase === 'reveal' || phase === 'cleared') text = String(num);
            else cls = 'on';
            if (phase === 'reveal' && num >= next) cls = 'hint';
          }
          if (phase === 'reveal' && i === wrong) cls = 'bad';
          return (
            <button key={`${n}-${i}`} type="button" className={`bm-cell num ${cls}`} onPointerDown={() => tap(i)} disabled={phase === 'cleared' || phase === 'reveal'} aria-label={text ? `Number ${text}` : num ? 'Hidden number' : 'Empty cell'}>
              {text}
            </button>
          );
        })}
      </Board>
      <Feedback kind={phase === 'reveal' ? 'bad' : phase === 'cleared' ? 'ok' : 'info'}>
        {phase === 'study'
          ? 'Memorise the positions, then tap 1 to start'
          : phase === 'hidden'
            ? `Tap ${next} next`
            : phase === 'cleared'
              ? 'Board cleared'
              : 'Wrong square: here is where they were'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: HiddenNumbers,
  scoreOrder: 'higher',
  content: {
    intro:
      'Hidden Numbers scatters the numbers from 1 upwards across a grid. Take as long as you like to study them. The moment you tap 1, every other number is covered, and you must tap the rest in order from memory.\n\nYou start with four numbers and get one more after every cleared board. Three wrong taps end the game.',
    howTo: [
      'Study where each number sits; there is no time limit at this stage.',
      'Tap 1 when you are ready. The remaining numbers turn into blank purple tiles.',
      'Tap the tiles in number order: 2, then 3, and so on.',
      'A wrong tap costs a life and reveals the board. You then retry the same count on a new layout.',
    ],
    scoring: 'Your score is the largest board you cleared, measured in numbers (for example, 9 means you tapped 1 to 9 from memory). Higher is better.',
    why: 'Because you choose when to start, the challenge is less about speed and more about how well you can lock a layout into memory. Tracing a route through the numbers before you begin is surprisingly effective.',
    tips: [
      'Trace the route 1, 2, 3… with your eyes several times before tapping 1.',
      'Notice shapes: the path between numbers often forms a zigzag or loop you can remember.',
      'Pay most attention to the higher numbers, which you will need to recall last.',
      'Tapping an empty square counts as a mistake once the numbers are hidden.',
    ],
    controls: 'Tap or click the squares.',
  },
});
