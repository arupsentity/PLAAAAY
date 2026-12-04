import { useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Choices, Feedback, Hud, Prompt, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown, useTimeout } from '../kit/hooks';
import { makeTimesQ, streakMultiplier, type TimesQ } from '../logic/times-table-dash';
import '../styles/number-word.css';

const DURATION = 60;

function TimesTableDash({ onFinish, best }: GameProps) {
  const [q, setQ] = useState<TimesQ>(() => makeTimesQ(0));
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [topStreak, setTopStreak] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Five in a row doubles your points.' });
  const done = useRef(false);

  const finish = (r: GameResult) => {
    if (done.current) return;
    done.current = true;
    onFinish(r);
  };

  const left = useCountdown(DURATION, () =>
    finish({
      score,
      display: `${score} points`,
      title: "Time's up",
      detail: `${correct} of ${answered} correct, longest streak ${topStreak}.`,
    }),
  );
  const over = left <= 0;

  // Short pause to show the result, then the next question.
  useTimeout(
    () => {
      setPicked(null);
      setQ(makeTimesQ(answered));
    },
    picked === null ? null : picked === q.answer ? 250 : 700,
    [picked, answered],
  );

  const choose = (v: number) => {
    if (over || picked !== null) return;
    setPicked(v);
    setAnswered((a) => a + 1);
    if (v === q.answer) {
      const s = streak + 1;
      const mult = streakMultiplier(s - 1);
      setStreak(s);
      setTopStreak((t) => Math.max(t, s));
      setCorrect((c) => c + 1);
      setScore((p) => p + mult);
      setMsg({ kind: 'ok', text: mult > 1 ? `+${mult} (×${mult} streak)` : '+1' });
    } else {
      setStreak(0);
      setMsg({ kind: 'bad', text: `${q.a} × ${q.b} = ${q.answer}. Streak reset.` });
    }
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 4) choose(q.options[n - 1]);
  }, !over);

  const mult = streakMultiplier(streak);
  return (
    <Stack gap={12}>
      <Hud items={[['Points', score], ['Streak', `${streak} (×${mult})`], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <Prompt size="xl" style={{ margin: '12px 0' }}>
        {q.a} × {q.b}
      </Prompt>
      <Choices
        options={q.options}
        cols={2}
        disabled={over || picked !== null}
        onPick={(o) => choose(o)}
        render={(o, i) => (
          <span style={{ fontSize: 28 }}>
            {o}
            <span className="g-muted" style={{ fontSize: 12, marginLeft: 8 }}>
              {i + 1}
            </span>
          </span>
        )}
        stateOf={(o) => (picked === null ? undefined : o === q.answer ? 'ok' : o === picked ? 'bad' : undefined)}
      />
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: TimesTableDash,
  scoreOrder: 'higher',
  content: {
    intro:
      'Times Table Dash is a 60-second multiple-choice run through the times tables from 2 to 12. Each question offers four answers, and the wrong ones are chosen to look tempting: neighbouring products from the same table and near misses.\n\nAnswering correctly several times in a row builds a streak multiplier, so steady accuracy is worth more than reckless speed.',
    howTo: [
      'Press Play; the clock starts at once.',
      'Read the multiplication and tap the correct product from the four options.',
      'Get five right in a row to earn double points, ten for triple and fifteen for quadruple.',
      'A wrong answer shows the correct product and resets your streak to zero.',
      'Keep answering until the minute is up.',
    ],
    scoring: 'Each correct answer is worth 1 point times your current streak multiplier (×1, ×2 from the 6th in a row, ×3 from the 11th, ×4 from the 16th). Wrong answers score nothing and reset the streak. Higher is better.',
    why: 'Distractors such as 7 × 8 versus 7 × 9 force you to actually know the fact rather than recognise a number that looks about right. The multiplier rewards consistency, which is what fluent recall really feels like.',
    tips: [
      'Check the last digit first: 6 × 7 must end in 2, which often rules out two options instantly.',
      'Losing a long streak hurts more than taking an extra half-second to be sure.',
      'The 9 times table has digits that add up to 9 (up to 9 × 10) — a quick sanity check.',
      'On a keyboard, keys 1 to 4 pick the options in reading order.',
    ],
    controls: 'Tap or click an answer. Keyboard: 1, 2, 3, 4 choose the options left to right, top to bottom.',
  },
});
