import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, fmtTime, C } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makePair, lengthFor, SHAPES, type Pair, type ShapeName } from '../logic/same-or-different';
import '../styles/reaction-quick.css';

const DURATION = 45;

function Sym({ s }: { s: ShapeName }) {
  const sh = SHAPES[s];
  return (
    <svg viewBox="0 0 100 100" className="rq-sym" aria-label={s} role="img">
      <path d={sh.d} fill={C.ink} fillRule={sh.evenOdd ? 'evenodd' : 'nonzero'} />
    </svg>
  );
}

function Row({ items }: { items: ShapeName[] }) {
  return (
    <div className="rq-row-box">
      {items.map((s, i) => (
        <Sym key={i} s={s} />
      ))}
    </div>
  );
}

function SameOrDifferent({ onFinish, best }: GameProps) {
  const [pair, setPair] = useState<Pair>(() => makePair(lengthFor(0)));
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Are the two rows exactly the same, in the same order?' });
  const st = useRef({ correct: 0, wrong: 0 });
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = st.current;
    onFinish({ score: s.correct, display: `${s.correct} correct`, title: "Time's up", detail: `${s.correct} right and ${s.wrong} wrong; your rows reached ${lengthFor(s.correct)} shapes long.` });
  });

  const answer = (saidSame: boolean) => {
    if (done.current) return;
    const s = st.current;
    if (saidSame === pair.same) {
      s.correct++;
      setScore(s.correct);
      setFlash('ok');
      setFb({ kind: 'ok', text: pair.same ? 'Correct — identical.' : 'Correct — they differ.' });
    } else {
      s.wrong++;
      setFlash('bad');
      setFb({ kind: 'bad', text: pair.same ? 'They were the same.' : 'They were different — look closely at every position.' });
    }
    setRound((r) => r + 1);
    setPair(makePair(lengthFor(s.correct)));
  };

  useKeyDown((e) => {
    const k = e.key.toLowerCase();
    if (k === 's' || e.key === 'ArrowLeft') {
      e.preventDefault();
      answer(true);
    } else if (k === 'd' || e.key === 'ArrowRight') {
      e.preventDefault();
      answer(false);
    }
  });

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Length', pair.a.length],
          ['Time', fmtTime(left)],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={left / DURATION} />
      <div key={round} className={`rq-rows ${flash === 'ok' ? 'rq-flash-ok' : flash === 'bad' ? 'rq-flash-bad' : ''}`} style={{ borderRadius: 16 }}>
        <Row items={pair.a} />
        <Row items={pair.b} />
      </div>
      <div className="rq-pair">
        <button type="button" className="g-btn g-btn-choice" onClick={() => answer(true)}>
          Same
        </button>
        <button type="button" className="g-btn g-btn-choice" onClick={() => answer(false)}>
          Different
        </button>
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: SameOrDifferent,
  scoreOrder: 'higher',
  content: {
    intro:
      'Same or Different puts two short rows of shapes in front of you. Decide whether they match exactly — same shapes, same order — or whether something has changed.\n\nThe rows start three shapes long and grow as you score, up to eight. You have 45 seconds.',
    howTo: [
      'Compare the two rows of shapes.',
      'Tap Same if every position matches, or Different if any shape is changed or two neighbours have swapped places.',
      'A new pair appears immediately after each answer.',
      'Every four correct answers adds another shape to the rows.',
    ],
    scoring: 'You score 1 point for every correct answer in 45 seconds. Wrong answers do not lose points. Higher is better.',
    why: 'Spotting a single change among similar items asks for careful, systematic scanning rather than a vague overall impression. As the rows get longer, a quick glance is no longer reliable.',
    tips: [
      'Scan position by position, left to right, rather than looking at each row as a whole.',
      'Changes are either one shape replaced or two neighbours swapped — swaps are easy to miss because both rows contain the same shapes.',
      'Group long rows into chunks of three or four and compare chunk by chunk.',
      'Wrong answers cost nothing but time, so keep a steady pace instead of freezing.',
    ],
    controls: 'Tap or click Same / Different. Keyboard: S or ← for Same, D or → for Different.',
  },
});
