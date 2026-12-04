import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { randInt } from '../kit/rng';
import '../styles/reaction-quick.css';

type Suit = 0 | 1 | 2 | 3; // spade, heart, diamond, club
interface Card {
  v: number; // 1 (Ace) … 13 (King)
  s: Suit;
  id: number;
}
type Guess = 'higher' | 'lower';

const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RANK_NAMES = ['', 'Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'];
let cardId = 0;
const draw = (): Card => ({ v: randInt(1, 13), s: randInt(0, 3) as Suit, id: ++cardId });

/** Pure comparison: 'push' when equal. */
function judge(cur: number, next: number, guess: Guess): 'win' | 'lose' | 'push' {
  if (next === cur) return 'push';
  return (next > cur) === (guess === 'higher') ? 'win' : 'lose';
}

function SuitIcon({ s, size }: { s: Suit; size: string }) {
  const fill = s === 1 || s === 2 ? C.bad : C.ink;
  return (
    <svg viewBox="0 0 24 24" style={{ width: size, height: size, display: 'block' }} aria-hidden="true">
      {s === 0 && <path fill={fill} d="M12 2C19 9 22 12 22 15a4.5 4.5 0 0 1-8.6 1.6L15 22H9l1.6-5.4A4.5 4.5 0 0 1 2 15c0-3 3-6 10-13z" />}
      {s === 1 && <path fill={fill} d="M12 21C5 15 2 11.5 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3.5-3 7-10 13z" />}
      {s === 2 && <path fill={fill} d="M12 2l8 10-8 10-8-10z" />}
      {s === 3 && (
        <g fill={fill}>
          <circle cx="12" cy="7" r="4.6" />
          <circle cx="6.8" cy="14" r="4.6" />
          <circle cx="17.2" cy="14" r="4.6" />
          <path d="M11 13l-2 9h6l-2-9z" />
        </g>
      )}
    </svg>
  );
}

function CardView({ card, flip }: { card: Card | null; flip?: boolean }) {
  if (!card) return <div className="rq-card rq-back" aria-label="Face-down card" />;
  const red = card.s === 1 || card.s === 2;
  return (
    <div className={`rq-card ${flip ? 'rq-flip' : ''}`} style={{ color: red ? C.bad : C.ink }} aria-label={RANK_NAMES[card.v]}>
      <div className="rq-card-corner tl">
        <span>{RANKS[card.v]}</span>
        <SuitIcon s={card.s} size="0.8em" />
      </div>
      <div className="rq-card-mid">
        {card.v > 10 ? <span style={{ fontSize: 'clamp(40px, 12vw, 64px)' }}>{RANKS[card.v]}</span> : <SuitIcon s={card.s} size="100%" />}
      </div>
      <div className="rq-card-corner br">
        <span>{RANKS[card.v]}</span>
        <SuitIcon s={card.s} size="0.8em" />
      </div>
    </div>
  );
}

function HigherLower({ onFinish, best }: GameProps) {
  const [cur, setCur] = useState<Card>(draw);
  const [next, setNext] = useState<Card | null>(null);
  const [streak, setStreak] = useState(0);
  const [pushes, setPushes] = useState(0);
  const [lastGuess, setLastGuess] = useState<{ g: Guess; r: 'win' | 'lose' | 'push' } | null>(null);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Will the next card be higher or lower? Aces are low.' });
  const busy = useRef(false);
  const timer = useRef<number>();
  const done = useRef(false);
  const streakRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const guess = (g: Guess) => {
    if (busy.current || done.current) return;
    busy.current = true;
    const n = draw();
    const r = judge(cur.v, n.v, g);
    setNext(n);
    setLastGuess({ g, r });
    if (r === 'win') {
      streakRef.current += 1;
      setStreak(streakRef.current);
      setFb({ kind: 'ok', text: `${RANK_NAMES[n.v]} — correct!` });
    } else if (r === 'push') {
      setPushes((p) => p + 1);
      setFb({ kind: 'info', text: `Another ${RANK_NAMES[n.v]} — push. No point, carry on.` });
    } else {
      setFb({ kind: 'bad', text: `${RANK_NAMES[n.v]} — that was ${g === 'higher' ? 'lower' : 'higher'}.` });
    }
    timer.current = window.setTimeout(() => {
      if (r === 'lose') {
        if (done.current) return;
        done.current = true;
        const s = streakRef.current;
        onFinish({ score: s, display: `${s} in a row`, title: 'Wrong call', detail: `Your run ended on ${RANK_NAMES[cur.v]} → ${RANK_NAMES[n.v]} after ${s} correct guess${s === 1 ? '' : 'es'}.` });
        return;
      }
      setCur(n);
      setNext(null);
      setLastGuess(null);
      busy.current = false;
    }, r === 'lose' ? 1200 : 750);
  };

  useKeyDown((e) => {
    if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'h') {
      e.preventDefault();
      guess('higher');
    } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 'l') {
      e.preventDefault();
      guess('lower');
    }
  });

  const stateOf = (g: Guess) => (lastGuess && lastGuess.g === g ? (lastGuess.r === 'win' ? 'ok' : lastGuess.r === 'lose' ? 'bad' : '') : '');

  return (
    <Stack>
      <Hud
        items={[
          ['Streak', streak],
          ['Pushes', pushes],
          ['Best', best ?? '—'],
        ]}
      />
      <div className="rq-cards">
        <CardView key={cur.id} card={cur} />
        <CardView key={next ? next.id : 'back'} card={next} flip />
      </div>
      <div className="rq-pair">
        <button type="button" className={`g-btn g-btn-choice ${stateOf('higher')}`} onClick={() => guess('higher')}>
          ▲ Higher
        </button>
        <button type="button" className={`g-btn g-btn-choice ${stateOf('lower')}`} onClick={() => guess('lower')}>
          ▼ Lower
        </button>
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: HigherLower,
  scoreOrder: 'higher',
  content: {
    intro:
      'Higher or Lower is the classic card guessing game. One card is face up; you call whether the next card off the deck will be higher or lower.\n\nGuess right and your streak grows. If the next card has the same value, it is a push — no point, but no harm either. One wrong call ends the run.',
    howTo: [
      'Look at the face-up card. Aces are low (1) and Kings are high (13).',
      'Tap Higher or Lower to predict the next card.',
      'The next card is turned over; if you were right it becomes the new card to beat.',
      'A card of equal value is a push: the game continues with no point scored.',
      'The run ends on your first wrong guess.',
    ],
    scoring: 'Your score is the number of correct guesses in a row before your first wrong call. Pushes do not add to the streak or end it. Higher is better.',
    why: 'Every guess is a small probability judgement: with a 4 showing, far more values are higher than lower. The game rewards sticking to the odds even when a hunch says otherwise.',
    tips: [
      'Each card is drawn from a fresh, fully shuffled deck, so earlier cards do not change the odds.',
      'With 7 showing the odds are even (six values either side); everywhere else, pick the side with more values.',
      'With an Ace, Higher can only fail on a push; with a King, Lower is equally safe.',
      'Long streaks come from making the sensible call every time, not from guessing patterns.',
    ],
    controls: 'Tap or click Higher / Lower. Keyboard: ↑ or H for Higher, ↓ or L for Lower.',
  },
});
