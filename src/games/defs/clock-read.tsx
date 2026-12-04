import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, Choices, fmtTime, C } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makeQuestion, levelFor, type ClockQuestion } from '../logic/clock-read';
import '../styles/reaction-quick.css';

const DURATION = 60;
const LEVEL_NAMES = ['Whole hours', 'Quarter hours', 'Five minutes', 'Exact minute'];

function Clock({ h, m }: { h: number; m: number }) {
  const hourA = ((h % 12) + m / 60) * 30;
  const minA = m * 6;
  return (
    <svg viewBox="0 0 200 200" style={{ width: 'min(100%, 36vh, 260px)', display: 'block', margin: '0 auto' }} role="img" aria-label="Analogue clock">
      <circle cx="100" cy="100" r="95" fill="#fff" stroke={C.ink} strokeWidth="5" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i * 6 * Math.PI) / 180;
        const major = i % 5 === 0;
        const r1 = major ? 78 : 84;
        return (
          <line
            key={i}
            x1={100 + Math.sin(a) * r1}
            y1={100 - Math.cos(a) * r1}
            x2={100 + Math.sin(a) * 89}
            y2={100 - Math.cos(a) * 89}
            stroke={C.ink}
            strokeWidth={major ? 3 : 1.2}
            opacity={major ? 1 : 0.55}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text key={n} x={100 + Math.sin(a) * 63} y={100 - Math.cos(a) * 63} textAnchor="middle" dominantBaseline="central" fontSize="17" fontWeight="700" fill={C.ink}>
            {n}
          </text>
        );
      })}
      <line x1="100" y1="100" x2="100" y2="52" stroke={C.ink} strokeWidth="8" strokeLinecap="round" transform={`rotate(${hourA} 100 100)`} />
      <line x1="100" y1="100" x2="100" y2="22" stroke={C.coral} strokeWidth="4" strokeLinecap="round" transform={`rotate(${minA} 100 100)`} />
      <circle cx="100" cy="100" r="6" fill={C.ink} />
    </svg>
  );
}

function ClockReader({ onFinish, best }: GameProps) {
  const [q, setQ] = useState<ClockQuestion>(() => makeQuestion(0));
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Short black hand: hours. Long red hand: minutes.' });
  const st = useRef({ correct: 0, answered: 0 });
  const timer = useRef<number>();
  const done = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = st.current;
    onFinish({ score: s.correct, display: `${s.correct} correct`, title: "Time's up", detail: `You read ${s.correct} of ${s.answered} clocks correctly, reaching the "${LEVEL_NAMES[levelFor(s.correct)].toLowerCase()}" stage.` });
  });

  const choose = (o: string) => {
    if (picked || done.current) return;
    const s = st.current;
    s.answered++;
    setPicked(o);
    if (o === q.answer) {
      s.correct++;
      setScore(s.correct);
      setFb({ kind: 'ok', text: `Yes, ${q.answer}.` });
    } else setFb({ kind: 'bad', text: `It was ${q.answer}.` });
    timer.current = window.setTimeout(() => {
      setQ(makeQuestion(levelFor(s.correct)));
      setPicked(null);
    }, o === q.answer ? 350 : 900);
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 4) choose(q.options[n - 1]);
  });

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Stage', LEVEL_NAMES[q.level]],
          ['Time', fmtTime(left)],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={left / DURATION} />
      <Clock h={q.h} m={q.m} />
      <Choices
        options={q.options}
        render={(o) => <span style={{ fontSize: 22, fontVariantNumeric: 'tabular-nums' }}>{o}</span>}
        onPick={(o) => choose(o)}
        stateOf={(o) => (picked ? (o === q.answer ? 'ok' : o === picked ? 'bad' : undefined) : undefined)}
      />
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: ClockReader,
  scoreOrder: 'higher',
  content: {
    intro:
      'Clock Reader shows an analogue clock face and four possible times. Pick the one the clock is showing before the minute runs out.\n\nThe early clocks show whole hours, then the game moves on to quarter hours, five-minute steps and finally exact minutes. The wrong answers are typical misreadings, such as mixing up the two hands.',
    howTo: [
      'Look at the clock: the short black hand shows the hour, the long red hand shows the minutes.',
      'Tap the matching time from the four options (or press 1–4).',
      'A new clock appears after each answer; wrong answers show the correct time briefly.',
      'Every few correct answers the clocks become more precise.',
    ],
    scoring: 'You score 1 point for each clock read correctly in 60 seconds. Wrong answers do not lose points, but the short pause costs you time. Higher is better.',
    why: 'Reading an analogue clock means combining two hands that move at different speeds, and remembering that the hour hand creeps forward through the hour. Quick, accurate reading is a handy everyday skill.',
    tips: [
      'Read the minute hand first, then decide the hour: at 2:50 the hour hand is nearly on 3, but it is still 2 o’clock.',
      'Each number on the dial is five minutes for the long hand: the 4 means 20 minutes.',
      'For exact minutes, find the nearest number and count the small ticks from there.',
      'If two options differ only by an hour, look at which side of the number the hour hand sits.',
    ],
    controls: 'Tap or click an answer. Keyboard: 1–4 for the options, left to right, top to bottom.',
  },
});
