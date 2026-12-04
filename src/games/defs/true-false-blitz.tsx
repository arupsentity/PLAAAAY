import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, Prompt, fmtTime, C } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makeStatement, levelFor, pointsFor, type Statement } from '../logic/true-false-blitz';
import '../styles/reaction-quick.css';

const DURATION = 60;

function TrueFalseBlitz({ onFinish, best }: GameProps) {
  const [q, setQ] = useState<Statement>(() => makeStatement(0));
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<{ n: number; ok: boolean } | null>(null);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Is the sum right? Answer as fast as you can.' });
  const st = useRef({ score: 0, streak: 0, correct: 0, answered: 0, bestStreak: 0 });
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = st.current;
    onFinish({
      score: s.score,
      display: `${s.score} points`,
      title: "Time's up",
      detail: `${s.correct} of ${s.answered} correct, longest streak ${s.bestStreak}.`,
    });
  });

  const answer = (said: boolean) => {
    if (done.current) return;
    const s = st.current;
    s.answered++;
    const ok = said === q.truth;
    if (ok) {
      s.correct++;
      s.streak++;
      s.bestStreak = Math.max(s.bestStreak, s.streak);
      const pts = pointsFor(s.streak);
      s.score += pts;
      setFb({ kind: 'ok', text: `+${pts}${s.streak > 1 ? `  (streak ${s.streak})` : ''}` });
    } else {
      s.streak = 0;
      setFb({ kind: 'bad', text: q.truth ? `It was true: ${q.text}` : `False: ${q.a} ${q.op} ${q.b} = ${q.correct}` });
    }
    setScore(s.score);
    setStreak(s.streak);
    setFlash({ n: s.answered, ok });
    setQ(makeStatement(levelFor(s.correct)));
  };

  useKeyDown((e) => {
    const k = e.key.toLowerCase();
    if (k === 't' || e.key === 'ArrowLeft') {
      e.preventDefault();
      answer(true);
    } else if (k === 'f' || e.key === 'ArrowRight') {
      e.preventDefault();
      answer(false);
    }
  });

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Streak', streak],
          ['Time', fmtTime(left)],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={left / DURATION} />
      <div
        key={flash?.n ?? 0}
        className={flash ? (flash.ok ? 'rq-flash-ok' : 'rq-flash-bad') : ''}
        style={{ width: '100%', background: '#fff', border: `2px solid ${C.line}`, borderRadius: 18, padding: '22px 10px' }}
      >
        <Prompt size="xl" style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', fontSize: 'clamp(28px, 9vw, 54px)' }}>
          {q.text}
        </Prompt>
      </div>
      <div className="rq-pair">
        <button type="button" className="g-btn g-btn-choice" onClick={() => answer(true)} style={{ background: C.mint, color: '#fff' }}>
          True
        </button>
        <button type="button" className="g-btn g-btn-choice" onClick={() => answer(false)} style={{ background: C.coral, color: '#fff' }}>
          False
        </button>
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: TrueFalseBlitz,
  scoreOrder: 'higher',
  content: {
    intro:
      'True or False Blitz shows you one finished sum at a time, such as 7 × 8 = 54, and you decide whether it is right. There is no typing — just a quick True or False.\n\nThe wrong statements are deliberately close to the real answer, so a glance is not enough. You have 60 seconds.',
    howTo: [
      'Read the statement in the middle of the screen.',
      'Tap True if the answer shown is correct, or False if it is not.',
      'A new statement appears immediately after each answer.',
      'Sums start with small additions and subtractions, then bring in times tables and division.',
    ],
    scoring: 'Each correct answer scores 10 points plus a streak bonus of 2 points for every answer in your current run of correct answers beyond the first, up to +10 (so the sixth correct in a row and beyond earn 20). A wrong answer scores nothing and resets the streak. Higher is better.',
    why: 'Checking an answer is a different skill from producing one: you often only need a quick test, such as whether the last digit or the size looks right. Under time pressure you learn which checks are fast and reliable.',
    tips: [
      'Check the last digit first: 7 × 8 must end in 6, so 54 is out straight away.',
      'Odd plus odd is always even — parity catches many false additions.',
      'False answers are near misses (off by one, two, ten, or a swapped pair of digits), so the rough size alone will not do.',
      'A long streak is worth double, so do not rush into careless mistakes.',
    ],
    controls: 'Tap or click True / False. Keyboard: T or ← for True, F or → for False.',
  },
});
