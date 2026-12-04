import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, fmtTime, C } from '../kit/ui';
import { useCountdown, useKeyDown, useSwipe } from '../kit/hooks';
import { pick, randInt } from '../kit/rng';
import { SHAPES, type ShapeName } from '../logic/same-or-different';
import '../styles/reaction-quick.css';

const DURATION = 40;
const FLIP_EVERY = 10;
const ROUND: ShapeName[] = ['circle', 'oval', 'ring', 'egg'];
const ANGULAR: ShapeName[] = ['square', 'triangle', 'diamond', 'star', 'hexagon', 'pentagon', 'plus'];
const COLOURS = [C.coral, C.sky, C.mint, C.violet, C.orange, C.pink, C.teal];

type Side = 'left' | 'right';
interface Item {
  shape: ShapeName;
  colour: string;
  rot: number;
  id: number;
}

function ShapeSorter({ onFinish, best }: GameProps) {
  const idRef = useRef(0);
  const makeItem = (prev?: Item): Item => {
    const pool = Math.random() < 0.5 ? ROUND : ANGULAR;
    let shape = pick(pool);
    if (prev && shape === prev.shape) shape = pick(pool.filter((s) => s !== shape));
    return { shape, colour: pick(COLOURS.filter((c) => c !== prev?.colour)), rot: randInt(0, 3) * 15 - 15, id: ++idRef.current };
  };
  const [item, setItem] = useState<Item>(() => makeItem());
  const [roundLeft, setRoundLeft] = useState(true); // true: round → left, angular → right
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const [banner, setBanner] = useState(0); // increments on each rule flip
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Round shapes go LEFT, angular shapes go RIGHT.' });
  const st = useRef({ score: 0, wrong: 0, nextFlip: FLIP_EVERY, roundLeft: true, flips: 0 });
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = st.current;
    onFinish({ score: s.score, display: `${s.score} points`, title: "Time's up", detail: `${s.score} shapes sorted correctly, ${s.wrong} wrong, through ${s.flips} rule flip${s.flips === 1 ? '' : 's'}.` });
  });

  const send = (side: Side) => {
    if (done.current) return;
    const s = st.current;
    const isRound = SHAPES[item.shape].round;
    const want: Side = isRound === s.roundLeft ? 'left' : 'right';
    if (side === want) {
      s.score++;
      setScore(s.score);
      setFlash('ok');
      setFb({ kind: 'ok', text: `${isRound ? 'Round' : 'Angular'} → ${want}` });
      if (s.score >= s.nextFlip) {
        s.nextFlip += FLIP_EVERY;
        s.roundLeft = !s.roundLeft;
        s.flips++;
        setRoundLeft(s.roundLeft);
        setBanner((b) => b + 1);
        setFb({ kind: 'info', text: `Rule flipped! Round shapes now go ${s.roundLeft ? 'LEFT' : 'RIGHT'}.` });
      }
    } else {
      s.wrong++;
      setFlash('bad');
      setFb({ kind: 'bad', text: `That ${isRound ? 'round' : 'angular'} shape belongs on the ${want}.` });
    }
    setItem((prev) => makeItem(prev));
  };

  const swipe = useSwipe((d) => {
    if (d === 'left' || d === 'right') send(d);
  });
  useKeyDown((e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      send('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      send('right');
    }
  });

  const sh = SHAPES[item.shape];
  const leftLabel = roundLeft ? 'Round' : 'Angular';
  const rightLabel = roundLeft ? 'Angular' : 'Round';

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Next flip', st.current.nextFlip],
          ['Time', fmtTime(left)],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={left / DURATION} />
      <div key={`b${banner}`} className="rq-banner" style={{ background: banner ? C.violet : C.ink }}>
        ← {leftLabel} &nbsp;|&nbsp; {rightLabel} →
      </div>
      <div key={item.id} className={`rq-stage ${flash === 'ok' ? 'rq-flash-ok' : flash === 'bad' ? 'rq-flash-bad' : ''}`} {...swipe} role="application" aria-label={`Shape: ${item.shape}`}>
        <svg viewBox="0 0 100 100" style={{ width: '62%', transform: `rotate(${item.rot}deg)` }} aria-hidden="true">
          <path d={sh.d} fill={item.colour} fillRule={sh.evenOdd ? 'evenodd' : 'nonzero'} stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="rq-pair">
        <button type="button" className="g-btn g-btn-choice" onClick={() => send('left')}>
          ← {leftLabel}
        </button>
        <button type="button" className="g-btn g-btn-choice" onClick={() => send('right')}>
          {rightLabel} →
        </button>
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: ShapeSorter,
  scoreOrder: 'higher',
  content: {
    intro:
      'Shape Sorter hands you one shape at a time to send left or right. Round shapes — circles, ovals, rings and eggs — go one way; shapes with corners go the other.\n\nEvery ten points the rule swaps sides, and the banner above the shape tells you the new arrangement. You have 40 seconds.',
    howTo: [
      'Check the banner: it shows which side round shapes go to and which side angular shapes go to.',
      'Send each shape to its side with the buttons, a left/right swipe on the shape, or the arrow keys.',
      'Colour and rotation do not matter — only whether the shape has corners.',
      'At 10, 20, 30… points the sides swap. The banner flashes and the buttons update.',
    ],
    scoring: 'You score 1 point for every shape sent to the correct side. Wrong answers do not lose points but do not count either. Higher is better.',
    why: 'Sorting by one feature is easy until the rule changes and an old habit pulls you the wrong way. The flips test how quickly you can let go of one rule and pick up another.',
    tips: [
      'Watch the Next flip counter so the swap never takes you by surprise.',
      'Right after a flip, slow down for two or three shapes while the new rule settles in.',
      'Stars, crosses and diamonds can look busy but all have corners — they are angular.',
      'Ignore the colours: they change randomly and have nothing to do with the rule.',
    ],
    controls: 'Tap the left/right buttons, swipe the shape left or right, or use the ← and → keys.',
  },
});
