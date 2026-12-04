import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Board } from '../kit/ui';
import { range } from '../kit/rng';
import { makePath } from '../logic/path-recall';
import '../styles/brain-memory.css';

const SIZE = 5;
const START = 3;
const MAX_LEN = 16;
const LIVES = 3;
type Phase = 'ready' | 'show' | 'input' | 'cleared' | 'reveal';

function PathRecall({ onFinish, best }: GameProps) {
  const [len, setLen] = useState(START);
  const [path, setPath] = useState<number[]>(() => makePath(START, SIZE));
  const [phase, setPhase] = useState<Phase>('ready');
  const [step, setStep] = useState(-1); // during 'show': index of head
  const [done, setDone] = useState(0); // correct taps so far
  const [wrong, setWrong] = useState<number | null>(null);
  const [lives, setLives] = useState(LIVES);
  const [longest, setLongest] = useState(0);
  const livesRef = useRef(LIVES);
  const longestRef = useRef(0);
  const finished = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  const speed = Math.max(330, 560 - len * 15);

  const finish = (all: boolean) => {
    if (finished.current) return;
    finished.current = true;
    const s = longestRef.current;
    finRef.current({
      score: s,
      display: `${s} steps`,
      title: all ? 'Every path traced' : 'Out of lives',
      detail: all ? `You retraced every path up to the maximum of ${MAX_LEN} steps.` : s > 0 ? `Your longest correctly retraced path was ${s} steps.` : 'No path completed this time. Try following the trail as a shape.',
    });
  };

  useEffect(() => {
    if (phase === 'ready') {
      const id = window.setTimeout(() => {
        setStep(0);
        setPhase('show');
      }, 700);
      return () => window.clearTimeout(id);
    }
    if (phase === 'show') {
      const id = window.setTimeout(
        () => {
          if (step + 1 < path.length) setStep(step + 1);
          else {
            setStep(-1);
            setDone(0);
            setPhase('input');
          }
        },
        step + 1 < path.length ? speed : speed + 400,
      );
      return () => window.clearTimeout(id);
    }
    if (phase === 'cleared' || phase === 'reveal') {
      const id = window.setTimeout(
        () => {
          if (livesRef.current <= 0) return finish(false);
          if (phase === 'cleared' && len >= MAX_LEN) return finish(true);
          const nl = phase === 'cleared' ? len + 1 : len;
          setLen(nl);
          setPath(makePath(nl, SIZE));
          setWrong(null);
          setPhase('ready');
        },
        phase === 'cleared' ? 700 : 1800,
      );
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, step, path, len, speed]);

  const tap = (i: number) => {
    if (phase !== 'input') return;
    if (i === path[done]) {
      const d = done + 1;
      setDone(d);
      if (d === path.length) {
        longestRef.current = Math.max(longestRef.current, path.length);
        setLongest(longestRef.current);
        setPhase('cleared');
      }
    } else {
      livesRef.current--;
      setLives(livesRef.current);
      setWrong(i);
      setPhase('reveal');
    }
  };

  return (
    <Stack>
      <Hud items={[['Length', len], ['Longest', longest], ['Lives', lives], ['Best', best ?? '—']]} />
      <Board cols={SIZE} gap={6} style={{ maxWidth: 'min(400px, 54vh)', width: '100%' }}>
        {range(SIZE * SIZE).map((i) => {
          const idx = path.indexOf(i);
          let cls = '';
          let text = '';
          if (phase === 'show' && idx !== -1 && idx <= step) cls = idx === step ? 'head' : 'trail';
          else if ((phase === 'input' || phase === 'cleared' || phase === 'reveal') && idx !== -1 && idx < done) cls = 'okfill';
          if (phase === 'reveal') {
            if (i === wrong) cls = 'bad';
            else if (idx >= done) cls = 'hint';
            if (idx !== -1) text = String(idx + 1);
          }
          return (
            <button key={i} type="button" className={`bm-cell num ${cls}`} onPointerDown={() => tap(i)} disabled={phase !== 'input'} aria-label={`Cell ${i + 1}`}>
              {text}
            </button>
          );
        })}
      </Board>
      <Feedback kind={phase === 'reveal' ? 'bad' : phase === 'cleared' ? 'ok' : 'info'}>
        {phase === 'show'
          ? 'Follow the path…'
          : phase === 'input'
            ? `Retrace it: ${done} / ${path.length}`
            : phase === 'cleared'
              ? 'Path complete'
              : phase === 'reveal'
                ? 'Off the path: numbers show the route'
                : 'Get ready…'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PathRecall,
  scoreOrder: 'higher',
  content: {
    intro:
      'Path Recall traces a route across a five by five grid, one square at a time, each step next to the last. Once it disappears, retrace the route by tapping the squares in the same order.\n\nPaths start three steps long and grow by one every time you finish one. You have three lives.',
    howTo: [
      'Watch the red head move square by square, leaving a light trail behind it.',
      'When the grid clears, tap the first square of the path, then each following square in order.',
      'Correct squares turn green as you go.',
      'A wrong square costs a life and shows the full route with numbers. You then get a fresh path of the same length.',
    ],
    scoring: 'Your score is the longest path you retraced correctly, up to a maximum of 16. Higher is better.',
    why: 'A path is easier to remember as a movement than as a list of squares, so this game rewards thinking in directions and shapes. Later paths double back and twist, which makes that harder.',
    tips: [
      'Describe the route as directions: "up, up, right, down".',
      'Remember where the path starts; a wrong first tap is the easiest life to lose.',
      'Each step is always next to the previous one, never diagonal, so if you lose track, check which neighbours make sense.',
      'Watch the whole grid, not just the head, so you see the overall shape forming.',
    ],
    controls: 'Tap or click the squares in order.',
  },
});
