import { useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Feedback, Hud, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown, useTimeout } from '../kit/hooks';
import { cmp, makePair, type Expr } from '../logic/bigger-value';
import '../styles/number-word.css';

const DURATION = 45;

function ExprView({ e }: { e: Expr }) {
  if (e.frac)
    return (
      <span className="nw-frac" aria-label={`${e.frac[0]} over ${e.frac[1]}`}>
        <span>{e.frac[0]}</span>
        <span>{e.frac[1]}</span>
      </span>
    );
  return <span>{e.text}</span>;
}

const valueText = (e: Expr): string => (e.frac ? `${e.frac[0]}/${e.frac[1]}` : `${e.text} = ${e.num}`);

function BiggerValue({ onFinish, best }: GameProps) {
  const [pair, setPair] = useState<[Expr, Expr]>(() => makePair(0));
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap the side with the larger value.' });
  const done = useRef(false);

  const finish = (r: GameResult) => {
    if (done.current) return;
    done.current = true;
    onFinish(r);
  };

  const left = useCountdown(DURATION, () =>
    finish({
      score: correct,
      display: `${correct} correct`,
      title: "Time's up",
      detail: `${correct} right and ${wrong} wrong in 45 seconds.`,
    }),
  );
  const over = left <= 0;
  const bigger: 0 | 1 = cmp(pair[0], pair[1]) > 0 ? 0 : 1;

  useTimeout(
    () => {
      setPicked(null);
      setPair(makePair(Math.floor(correct / 3)));
    },
    picked === null ? null : picked === bigger ? 300 : 1100,
    [picked],
  );

  const choose = (side: 0 | 1) => {
    if (over || picked !== null) return;
    setPicked(side);
    if (side === bigger) {
      setCorrect((c) => c + 1);
      setMsg({ kind: 'ok', text: 'Correct' });
    } else {
      setWrong((w) => w + 1);
      const fracs = pair[0].frac && pair[1].frac;
      setMsg({
        kind: 'bad',
        text: fracs ? `${valueText(pair[bigger])} is bigger than ${valueText(pair[1 - bigger])}` : `${valueText(pair[bigger])}, ${valueText(pair[1 - bigger])}`,
      });
    }
  };

  useKeyDown((e) => {
    if (e.key === 'ArrowLeft' || e.key === '1') {
      e.preventDefault();
      choose(0);
    } else if (e.key === 'ArrowRight' || e.key === '2') {
      e.preventDefault();
      choose(1);
    }
  }, !over);

  const state = (side: 0 | 1) => (picked === null ? '' : side === bigger ? 'ok' : side === picked ? 'bad' : '');
  return (
    <Stack gap={14}>
      <Hud items={[['Correct', correct], ['Wrong', wrong], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <p className="g-muted" style={{ margin: 0 }}>
        Which is bigger?
      </p>
      <div className="nw-duo">
        {([0, 1] as const).map((side) => (
          <button key={side} type="button" className={`nw-card ${state(side)}`} onPointerDown={() => choose(side)} disabled={over || picked !== null}>
            <ExprView e={pair[side]} />
          </button>
        ))}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: BiggerValue,
  scoreOrder: 'higher',
  content: {
    intro:
      'Bigger Value puts two calculations side by side and asks which one comes out larger. It might be a pair of sums, a product against a difference, a percentage of a number or two fractions.\n\nThe two values are never equal, and as you score more the gaps between them shrink, so a rough guess stops being enough.',
    howTo: [
      'Press Play; you have 45 seconds.',
      'Compare the two cards and tap the one with the larger value.',
      'The correct card lights up green; if you picked wrongly, both values are shown.',
      'A new pair appears straight away. Every three correct answers make the pairs a little closer and more varied.',
    ],
    scoring: 'You score one point for each correct choice in 45 seconds. Wrong choices score nothing and cost a moment while the answer is shown. Higher is better.',
    why: 'You do not always need the exact answer to compare two quantities: estimating, rounding or cancelling common parts is often faster. The game rewards knowing when an estimate is enough and when you need to calculate precisely.',
    tips: [
      'For two fractions, cross-multiply: 5/8 against 3/5 becomes 25 against 24.',
      '25% is a quarter and 75% is three quarters; 10% just moves the decimal point.',
      'When both cards are sums, compare the tens first and only look at units if the tens match.',
      'A fraction is close to 1 when the top and bottom are close together, like 7/8 or 10/11.',
    ],
    controls: 'Tap or click a card. Keyboard: Left arrow or 1 for the left card, Right arrow or 2 for the right card.',
  },
});
