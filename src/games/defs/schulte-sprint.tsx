import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Board } from '../kit/ui';
import { useInterval } from '../kit/hooks';
import { shuffle, range } from '../kit/rng';
import '../styles/brain-memory.css';

const N = 25;

function SchulteSprint({ onFinish, best }: GameProps) {
  const [grid] = useState<number[]>(() => shuffle(range(N).map((i) => i + 1)));
  const [next, setNext] = useState(1);
  const [bad, setBad] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const t0 = useRef(performance.now());
  const nextRef = useRef(1);
  const done = useRef(false);
  const badTimer = useRef(0);

  useInterval(() => setElapsed((performance.now() - t0.current) / 1000), done.current ? null : 100);
  useEffect(() => () => window.clearTimeout(badTimer.current), []);

  const tap = (n: number, cell: number) => {
    if (done.current) return;
    if (n === nextRef.current) {
      nextRef.current++;
      setNext(nextRef.current);
      if (n === N) {
        done.current = true;
        const secs = Math.round((performance.now() - t0.current) / 100) / 10;
        setElapsed(secs);
        onFinish({
          score: secs,
          display: `${secs.toFixed(1)} s`,
          title: 'Grid cleared',
          detail: `You found 1 to ${N} in ${secs.toFixed(1)} seconds with ${misses} wrong tap${misses === 1 ? '' : 's'}.`,
        });
      }
    } else if (n > nextRef.current) {
      setMisses((m) => m + 1);
      setBad(cell);
      window.clearTimeout(badTimer.current);
      badTimer.current = window.setTimeout(() => setBad(null), 300);
    }
  };

  return (
    <Stack>
      <Hud items={[['Find', next <= N ? next : 'Done'], ['Time', `${elapsed.toFixed(1)} s`], ['Misses', misses], ['Best', best !== null ? `${best.toFixed(1)} s` : '—']]} />
      <Board cols={5} gap={6} style={{ maxWidth: 'min(420px, 56vh)', width: '100%' }}>
        {grid.map((n, i) => (
          <button
            key={i}
            type="button"
            className={`bm-cell num ${n < next ? 'done' : ''} ${bad === i ? 'bad' : ''}`}
            onPointerDown={() => tap(n, i)}
            aria-label={`Number ${n}`}
          >
            {n}
          </button>
        ))}
      </Board>
      <Feedback kind={bad !== null ? 'bad' : 'info'}>{bad !== null ? `Not yet: look for ${next}` : `Tap ${next <= N ? next : ''} next`}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: SchulteSprint,
  scoreOrder: 'lower',
  content: {
    intro:
      'Number Hunt scatters the numbers 1 to 25 across a five by five grid. Tap them in order, from 1 up to 25, as fast as you can.\n\nThe clock starts the moment the grid appears and stops on your final tap. Numbers you have found fade out, so the board slowly clears as you go.',
    howTo: [
      'Find the number 1 and tap it.',
      'Carry on with 2, 3, 4 and so on; the next target is always shown at the top.',
      'Tapping a number out of order flashes red and adds to your miss count, but does not stop the clock.',
      'Tap 25 to finish.',
    ],
    scoring: 'Your score is the time taken in seconds, to one decimal place. Lower is better. Misses are listed but add no time penalty beyond the seconds they cost you.',
    why: 'Grids like this reward a wide, steady gaze over frantic searching. Over a few runs you start to notice where numbers are as you pass them, so later numbers are found faster.',
    tips: [
      'Keep your eyes resting near the centre of the grid and let your side vision do the searching.',
      'While tapping one number, already start looking for the next.',
      'Notice numbers you spot early (for example 20-something) and remember roughly where they were.',
      'A short pause to find a number beats a run of wrong taps.',
    ],
    controls: 'Tap or click the numbers in order.',
  },
});
