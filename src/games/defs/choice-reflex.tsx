import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { rand, chance } from '../kit/rng';
import '../styles/reaction-quick.css';

const TRIALS = 20;
const PENALTY = 300;

type Side = 'left' | 'right';
type Phase = 'wait' | 'go' | 'fb';

function Arrow({ dir }: { dir: Side }) {
  return (
    <svg viewBox="0 0 100 100" style={{ width: 'min(46%, 180px)', transform: dir === 'left' ? 'scaleX(-1)' : undefined }} aria-label={`Arrow pointing ${dir}`} role="img">
      <path d="M10 38 H55 V18 L92 50 L55 82 V62 H10 Z" fill="#fff" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

function ChoiceReflex({ onFinish, best }: GameProps) {
  const [trial, setTrial] = useState(0);
  const [attempt, setAttempt] = useState(0); // re-arms the wait after a false start
  const [phase, setPhase] = useState<Phase>('wait');
  const [dir, setDir] = useState<Side>('left');
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Wait for the arrow, then hit that side.' });
  const [last, setLast] = useState<number | null>(null);
  const phaseRef = useRef<Phase>('wait');
  const dirRef = useRef<Side>('left');
  const goAt = useRef(0);
  const timer = useRef<number>();
  const results = useRef<{ t: number; wrong: boolean }[]>([]);
  const done = useRef(false);

  useEffect(() => {
    phaseRef.current = 'wait';
    setPhase('wait');
    timer.current = window.setTimeout(() => {
      const d: Side = chance(0.5) ? 'left' : 'right';
      dirRef.current = d;
      setDir(d);
      phaseRef.current = 'go';
      goAt.current = performance.now();
      setPhase('go');
    }, rand(800, 2500));
    return () => window.clearTimeout(timer.current);
  }, [trial, attempt]);

  const press = (side: Side) => {
    if (done.current) return;
    const ph = phaseRef.current;
    if (ph === 'wait') {
      window.clearTimeout(timer.current);
      setFb({ kind: 'bad', text: 'Too soon! Wait for the arrow.' });
      setAttempt((a) => a + 1);
      return;
    }
    if (ph !== 'go') return;
    const rt = Math.round(performance.now() - goAt.current);
    const wrong = side !== dirRef.current;
    const t = rt + (wrong ? PENALTY : 0);
    results.current.push({ t, wrong });
    setLast(t);
    phaseRef.current = 'fb';
    setPhase('fb');
    setFb(wrong ? { kind: 'bad', text: `Wrong side: ${rt} ms + ${PENALTY} ms` } : { kind: 'ok', text: `${rt} ms` });
    timer.current = window.setTimeout(() => {
      if (results.current.length >= TRIALS) {
        if (done.current) return;
        done.current = true;
        const r = results.current;
        const avg = Math.round(r.reduce((a, b) => a + b.t, 0) / r.length);
        const rights = r.filter((x) => !x.wrong).map((x) => x.t);
        onFinish({
          score: avg,
          display: `${avg} ms`,
          title: 'Average choice time',
          detail: `${rights.length} of ${TRIALS} correct${rights.length ? `; fastest correct answer ${Math.min(...rights)} ms` : ''}.`,
        });
      } else setTrial((n) => n + 1);
    }, 550);
  };

  useKeyDown((e) => {
    if (e.repeat) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      press('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      press('right');
    }
  });

  const shownTrial = Math.min(trial + 1, TRIALS);

  return (
    <Stack>
      <Hud
        items={[
          ['Trial', `${shownTrial} / ${TRIALS}`],
          ['Last', last !== null ? `${last} ms` : '—'],
          ['Best avg', best ? `${best} ms` : '—'],
        ]}
      />
      <div className="rq-split">
        <button type="button" onPointerDown={() => press('left')} style={{ background: C.sky }} aria-label="Left">
          Left
        </button>
        <button type="button" onPointerDown={() => press('right')} style={{ background: C.violet, borderLeft: '3px solid #fff' }} aria-label="Right">
          Right
        </button>
        <div className="rq-split-center">{phase === 'go' ? <Arrow dir={dir} /> : <span style={{ fontSize: 34, opacity: 0.7 }}>{phase === 'wait' ? '·' : ''}</span>}</div>
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: ChoiceReflex,
  scoreOrder: 'lower',
  content: {
    intro:
      'Choice Reflex adds a decision to a reaction test. After a random pause an arrow appears, pointing left or right, and you hit the matching half of the screen.\n\nIt is a little slower than a plain reaction test because your brain has to pick a side first — and a wrong pick costs extra time.',
    howTo: [
      'Wait while the pad shows only a small dot.',
      'When an arrow appears, tap the half of the pad it points to (or press the left / right arrow key).',
      'Pressing before the arrow appears restarts that trial with a new random delay.',
      `Complete ${TRIALS} trials to see your average.`,
    ],
    scoring: `Each trial's time is your reaction time in milliseconds; a wrong side adds a ${PENALTY} ms penalty. Your score is the average over ${TRIALS} trials. Lower is better.`,
    why: 'A two-choice response asks you to recognise a direction and map it to a hand in one quick step. The penalty makes guessing a poor strategy, so it rewards fast but genuine decisions.',
    tips: [
      'Rest one finger (or thumb) on each half so neither hand has to travel.',
      'Look at the centre of the pad, where the arrow appears.',
      'Guessing a side early rarely pays: half the time it costs you 300 ms on top.',
      'On a keyboard, keep two fingers resting on the arrow keys.',
    ],
    controls: 'Tap the left or right half of the pad. Keyboard: ← and → arrow keys.',
  },
});
