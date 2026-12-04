import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Choices, Feedback, Hud, Prompt, Stack, TimeBar } from '../kit/ui';
import { useInterval, useKeyDown, useTimeout } from '../kit/hooks';
import { makeEstimateQ, type EstimateQ } from '../logic/estimate-it';
import '../styles/number-word.css';

const ROUNDS = 15;
const LIMIT = 5000;

const fmtExact = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));

function EstimateIt({ onFinish, best }: GameProps) {
  const [round, setRound] = useState(0);
  const [q, setQ] = useState<EstimateQ>(() => makeEstimateQ(0));
  const [picked, setPicked] = useState<number | 'timeout' | null>(null);
  const [correct, setCorrect] = useState(0);
  const [msLeft, setMsLeft] = useState(LIMIT);
  const startedAt = useRef(performance.now());
  const done = useRef(false);

  // Per-question clock.
  useInterval(
    () => {
      const remaining = Math.max(0, LIMIT - (performance.now() - startedAt.current));
      setMsLeft(remaining);
      if (remaining === 0) setPicked((p) => (p === null ? 'timeout' : p));
    },
    picked === null ? 100 : null,
  );

  const next = () => {
    const r = round + 1;
    if (r >= ROUNDS) {
      if (done.current) return;
      done.current = true;
      onFinish({
        score: correct,
        display: `${correct} / ${ROUNDS}`,
        title: correct >= 13 ? 'Sharp estimating' : 'All rounds done',
        detail: `You picked the closest estimate in ${correct} of ${ROUNDS} rounds.`,
      });
      return;
    }
    setRound(r);
    setQ(makeEstimateQ(r));
    setPicked(null);
    setMsLeft(LIMIT);
    startedAt.current = performance.now();
  };

  useTimeout(next, picked === null ? null : picked === q.answer ? 900 : 1900, [picked, round]);

  const choose = (v: number) => {
    if (picked !== null) return;
    setPicked(v);
    if (v === q.answer) setCorrect((c) => c + 1);
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 4) choose(q.options[n - 1]);
  });

  const answered = picked !== null;
  const ok = picked === q.answer;
  return (
    <Stack gap={14}>
      <Hud items={[['Round', `${round + 1} / ${ROUNDS}`], ['Correct', correct], ['Best', best !== null ? `${best} / ${ROUNDS}` : '—']]} />
      <TimeBar fraction={msLeft / LIMIT} />
      <p className="g-muted" style={{ margin: 0 }}>
        Closest estimate?
      </p>
      <Prompt size="xl" style={{ margin: '8px 0' }}>
        {q.text}
      </Prompt>
      <Choices
        options={q.options}
        cols={2}
        disabled={answered}
        onPick={(o) => choose(o)}
        render={(o) => <span style={{ fontSize: 24 }}>≈ {o.toLocaleString('en-GB')}</span>}
        stateOf={(o) => (!answered ? undefined : o === q.answer ? 'ok' : o === picked ? 'bad' : undefined)}
      />
      <Feedback kind={answered ? (ok ? 'ok' : 'bad') : 'info'}>
        {!answered
          ? 'You have five seconds.'
          : `${picked === 'timeout' ? 'Out of time. ' : ok ? 'Yes! ' : ''}${q.text} = ${fmtExact(q.exact)}`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: EstimateIt,
  scoreOrder: 'higher',
  content: {
    intro:
      'Estimate It shows a calculation that would be tedious to work out exactly, such as 48 × 21 or 912 ÷ 8, and gives you five seconds to choose the closest of four rounded estimates.\n\nThe options are spread well apart, so a sensible rounding is enough. The challenge is doing it quickly, and the calculations get larger over fifteen rounds.',
    howTo: [
      'Read the calculation.',
      'Round the numbers in your head and work out roughly what the answer should be.',
      'Tap the estimate closest to the true answer before the bar runs out.',
      'The exact answer is shown after every round.',
      'Fifteen rounds make a game.',
    ],
    scoring: 'You score one point for each round where you choose the closest estimate within five seconds, out of 15. Running out of time counts as a miss. Higher is better.',
    why: 'Quick estimation is the arithmetic most people actually use: checking a bill, sizing up a quantity or spotting a calculator slip. Four options with large gaps between them mean you need the right order of magnitude and a rough leading digit, not a precise answer.',
    tips: [
      'Round each number to one significant figure: 48 × 21 is about 50 × 20 = 1,000.',
      'For division, round the top to a number the bottom divides neatly: 912 ÷ 8 is close to 880 ÷ 8 = 110 or 960 ÷ 8 = 120.',
      'Count the digits first. Getting the number of zeros right eliminates most wrong options.',
      'In a multiplication, if you rounded a number up, the true answer sits a little below your estimate; if you rounded down, a little above.',
    ],
    controls: 'Tap or click an estimate. Keyboard: 1, 2, 3, 4 choose the options in reading order.',
  },
});
