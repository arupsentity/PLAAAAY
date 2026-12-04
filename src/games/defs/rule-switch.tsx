import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { pick, chance } from '../kit/rng';
import '../styles/brain-memory.css';

const DURATION = 45;
const NUMBERS = [1, 2, 3, 4, 6, 7, 8, 9];
const BLUE = '#2F7BFF';
const ORANGE = '#FF7A1A';

type Card = { n: number; rule: 'parity' | 'size' };
type Ans = 'odd' | 'even' | 'low' | 'high';

function makeCard(prev: Card | null): Card {
  let n = pick(NUMBERS);
  while (prev && n === prev.n) n = pick(NUMBERS);
  return { n, rule: chance(0.5) ? 'parity' : 'size' };
}

const correctAnswer = (c: Card): Ans => (c.rule === 'parity' ? (c.n % 2 ? 'odd' : 'even') : c.n < 5 ? 'low' : 'high');

function RuleSwitch({ onFinish, best }: GameProps) {
  const [card, setCard] = useState<Card>(() => makeCard(null));
  const [right, setRight] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; text: string; n: number } | null>(null);
  const stats = useRef({ right: 0, wrong: 0, switchRight: 0, switches: 0 });
  const prevRule = useRef<Card['rule'] | null>(null);
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = stats.current;
    onFinish({
      score: s.right,
      display: `${s.right} correct`,
      title: "Time's up",
      detail: `${s.right} right, ${s.wrong} wrong. On cards where the rule had just changed you got ${s.switchRight} of ${s.switches}.`,
    });
  });

  const answer = (a: Ans) => {
    if (done.current) return;
    const want = correctAnswer(card);
    const ok = a === want;
    const switched = prevRule.current !== null && prevRule.current !== card.rule;
    if (switched) stats.current.switches++;
    if (ok) {
      stats.current.right++;
      if (switched) stats.current.switchRight++;
      setRight(stats.current.right);
    } else stats.current.wrong++;
    const ruleName = card.rule === 'parity' ? 'blue card: odd or even' : 'orange card: low or high';
    setFb((f) => ({ ok, text: ok ? 'Correct' : `${card.n} on a ${ruleName}, so ${want}`, n: (f?.n ?? 0) + 1 }));
    prevRule.current = card.rule;
    setCard((c) => makeCard(c));
  };

  useKeyDown((e) => {
    const map: Record<string, Ans> = { a: 'odd', s: 'even', k: 'low', l: 'high' };
    const a = map[e.key.toLowerCase()];
    if (a) answer(a);
  });

  const color = card.rule === 'parity' ? BLUE : ORANGE;
  const btn = (a: Ans, label: string, key: string) => (
    <button type="button" className="g-btn g-btn-choice" onPointerDown={(e) => (e.preventDefault(), answer(a))} aria-label={label}>
      {label}
      <span className="g-muted" style={{ marginLeft: 4, fontSize: '0.75em' }}>
        {key}
      </span>
    </button>
  );

  return (
    <Stack>
      <Hud items={[['Correct', right], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <div
        key={fb?.n ?? 0}
        className="bm-card"
        style={{ background: color, borderColor: fb ? (fb.ok ? '#0FAF7F' : '#E5402E') : color, maxWidth: 220, minHeight: 150, borderWidth: 5 }}
        aria-label={`${card.n} on a ${card.rule === 'parity' ? 'blue' : 'orange'} card`}
      >
        <div className="bm-big" style={{ color: '#fff', fontSize: 'clamp(3.5rem, 18vw, 5.5rem)' }}>
          {card.n}
        </div>
      </div>
      <Feedback kind={fb ? (fb.ok ? 'ok' : 'bad') : 'info'}>{fb ? fb.text : 'Blue: odd or even? Orange: lower or higher than 5?'}</Feedback>
      <div className="bm-rules">
        <div className="bm-rule" style={{ background: BLUE }}>
          <div className="bm-rule-h">Blue card</div>
          {btn('odd', 'Odd', 'A')}
          {btn('even', 'Even', 'S')}
        </div>
        <div className="bm-rule" style={{ background: ORANGE }}>
          <div className="bm-rule-h">Orange card</div>
          {btn('low', 'Low', 'K')}
          {btn('high', 'High', 'L')}
        </div>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: RuleSwitch,
  scoreOrder: 'higher',
  content: {
    intro:
      'Rule Switch shows a number from 1 to 9 (never 5) on a coloured card. The colour tells you which question to answer: blue asks whether the number is odd or even, orange asks whether it is lower or higher than 5.\n\nThe colour changes unpredictably, so you keep swapping between two rules against a 45-second clock.',
    howTo: [
      'Look at the card colour first, then the number.',
      'Blue card: tap Odd or Even in the blue group.',
      'Orange card: tap Low (1–4) or High (6–9) in the orange group.',
      'Answering with the wrong group counts as a mistake, even if the answer would be right for the other rule.',
    ],
    scoring: 'One point per correct answer within 45 seconds. Mistakes score nothing but do not subtract. Higher is better.',
    why: 'Switching between rules takes a moment of mental reconfiguration, and the first card after a change is usually the slowest. Your results show how you did on exactly those switch cards.',
    tips: [
      'Let the colour choose the button group before you even think about the number.',
      'Expect a switch at any time; the rule can change on every card.',
      'Keyboard players can keep two fingers on A/S and two on K/L.',
      'If you make a mistake, read the correction and move straight on.',
    ],
    controls: 'Tap the answer buttons. Keyboard: A = Odd, S = Even, K = Low, L = High.',
  },
});
