import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, fmtTime, C } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makePair, slicePath, type PiePair } from '../logic/pie-compare';
import '../styles/reaction-quick.css';

const DURATION = 45;
type Side = 'left' | 'right';

function Pie({ frac, start, colour }: { frac: number; start: number; colour: string }) {
  return (
    <svg viewBox="0 0 100 100" style={{ width: '100%', display: 'block' }} aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill={C.paper} stroke={C.ink} strokeWidth="2" />
      <path d={slicePath(frac, start)} fill={colour} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function PieCompare({ onFinish, best }: GameProps) {
  const [pair, setPair] = useState<PiePair>(() => makePair(0));
  const [picked, setPicked] = useState<Side | null>(null);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap the pie with the bigger coloured slice.' });
  const st = useRef({ score: 0, answered: 0, smallest: 1 });
  const timer = useRef<number>();
  const done = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = st.current;
    onFinish({
      score: s.score,
      display: `${s.score} correct`,
      title: "Time's up",
      detail: `${s.score} of ${s.answered} right${s.score ? `; you told apart slices just ${Math.round(s.smallest * 1000) / 10} percentage points apart` : ''}.`,
    });
  });

  const bigSide: Side = pair.left > pair.right ? 'left' : 'right';

  const choose = (side: Side) => {
    if (picked || done.current) return;
    const s = st.current;
    s.answered++;
    setPicked(side);
    const pct = (f: number) => `${Math.round(f * 100)}%`;
    if (side === bigSide) {
      s.score++;
      s.smallest = Math.min(s.smallest, pair.diff);
      setScore(s.score);
      setFb({ kind: 'ok', text: `Yes: ${pct(pair.left)} vs ${pct(pair.right)}.` });
    } else setFb({ kind: 'bad', text: `The ${bigSide} one was bigger: ${pct(pair.left)} vs ${pct(pair.right)}.` });
    timer.current = window.setTimeout(() => {
      setPair(makePair(s.score));
      setPicked(null);
    }, side === bigSide ? 450 : 1000);
  };

  useKeyDown((e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      choose('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      choose('right');
    }
  });

  const cls = (side: Side) => (picked ? (side === bigSide ? 'ok' : side === picked ? 'bad' : '') : '');

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Gap', `${(pair.diff * 100).toFixed(1)}%`],
          ['Time', fmtTime(left)],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={left / DURATION} />
      <div className="rq-pies">
        <button type="button" className={`rq-pie-btn ${cls('left')}`} onPointerDown={() => choose('left')} aria-label="Left pie">
          <Pie frac={pair.left} start={pair.leftStart} colour={C.violet} />
        </button>
        <button type="button" className={`rq-pie-btn ${cls('right')}`} onPointerDown={() => choose('right')} aria-label="Right pie">
          <Pie frac={pair.right} start={pair.rightStart} colour={C.orange} />
        </button>
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PieCompare,
  scoreOrder: 'higher',
  content: {
    intro:
      'Pie Compare shows two pie charts side by side, each with one coloured slice. Tap the pie whose slice is the larger fraction of the whole.\n\nThe first pairs are easy to tell apart, but the gap shrinks with every correct answer, down to just two percentage points. The two are never equal. You have 45 seconds.',
    howTo: [
      'Look at the coloured slice in each pie.',
      'Tap the pie with the bigger slice (or press ← / →).',
      'After each answer you see both percentages, then a new pair appears.',
      'Each correct answer makes the difference between the slices smaller.',
    ],
    scoring: 'You score 1 point for each correct pick in 45 seconds. Wrong picks do not lose points but show the answer for a moment longer. Higher is better.',
    why: 'Judging angles and areas is harder than judging lengths, especially when the slices start at different positions. The shrinking gap shows how fine your eye for proportion really is.',
    tips: [
      'Compare the uncoloured parts too: the smaller empty part means the bigger slice.',
      'Use the half-way mark as a reference — is each slice more or less than a semicircle?',
      'The slices start at random angles, so mentally rotate one to line up with the other.',
      'The Gap figure in the top bar tells you how close the next pair will be.',
    ],
    controls: 'Tap or click a pie. Keyboard: ← for the left pie, → for the right pie.',
  },
});
