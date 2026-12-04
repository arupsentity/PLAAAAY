import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makeStroopTrial, STROOP_COLORS, type StroopTrial } from '../logic/stroop-clash';
import '../styles/brain-memory.css';

const DURATION = 60;

function StroopClash({ onFinish, best }: GameProps) {
  const [trial, setTrial] = useState<StroopTrial>(() => makeStroopTrial(null));
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; n: number } | null>(null);
  const stats = useRef({ right: 0, wrong: 0 });
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const { right: r, wrong: w } = stats.current;
    const score = Math.max(0, r - w);
    onFinish({
      score,
      display: `${score} points`,
      title: "Time's up",
      detail: `${r} correct and ${w} wrong in ${DURATION} seconds (each wrong answer cost a point).`,
    });
  });

  const answer = (i: number) => {
    if (done.current) return;
    const ok = trial.options[i] === trial.ink;
    if (ok) {
      stats.current.right++;
      setRight((v) => v + 1);
    } else {
      stats.current.wrong++;
      setWrong((v) => v + 1);
    }
    setFb((f) => ({ ok, n: (f?.n ?? 0) + 1 }));
    setTrial((t) => makeStroopTrial(t));
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= 4) answer(k - 1);
  });

  const score = Math.max(0, right - wrong);
  const word = STROOP_COLORS[trial.word];
  const ink = STROOP_COLORS[trial.ink];

  return (
    <Stack>
      <Hud items={[['Score', score], ['Wrong', wrong], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <div className={`bm-card ${fb ? (fb.ok ? 'ok' : 'bad') : ''}`} key={fb?.n ?? 0}>
        <div className="bm-big" style={{ color: ink.hex }} aria-label={`The word ${word.name} printed in ${ink.name}`}>
          {word.name.toUpperCase()}
        </div>
      </div>
      <Feedback kind={fb ? (fb.ok ? 'ok' : 'bad') : 'info'}>{fb ? (fb.ok ? 'Correct +1' : 'Wrong −1') : 'Tap the colour of the ink, not the word.'}</Feedback>
      <div className="g-choices" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', width: '100%', maxWidth: 420 }}>
        {trial.options.map((c, i) => (
          <button key={i} type="button" className="g-btn g-btn-choice" onPointerDown={(e) => (e.preventDefault(), answer(i))} onKeyDown={(e) => e.key === 'Enter' && answer(i)}>
            <span className="g-muted" style={{ marginRight: 6 }}>
              {i + 1}
            </span>
            {STROOP_COLORS[c].name}
          </button>
        ))}
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: StroopClash,
  scoreOrder: 'higher',
  content: {
    intro:
      'Colour Clash shows a colour name, such as BLUE, printed in an ink that may not match it. Your task is to ignore what the word says and answer with the colour of the ink.\n\nSome words match their ink and some do not, so you cannot settle into one habit. You have 60 seconds to answer as many as you can.',
    howTo: [
      'Look at the word in the card.',
      'Work out the colour of the letters themselves, ignoring the meaning of the word.',
      'Tap the button with that colour name (or press 1–4 on a keyboard).',
      'A new word appears straight away. Keep going until the timer runs out.',
    ],
    scoring:
      'Each correct answer adds one point and each wrong answer takes one away. Your score never drops below zero, and a higher score is better.',
    why: 'Reading is so automatic that the meaning of a word pushes into your answer even when you are told to ignore it. Answering by ink colour means holding back that automatic response again and again under time pressure.',
    tips: [
      'Let your eyes go slightly soft on the letters so you notice the colour before you read the word.',
      'Say the ink colour in your head, not the word.',
      'The buttons move between trials, so read the button labels rather than relying on position.',
      'Accuracy matters: a wrong answer cancels out a right one, so a slightly slower, careful pace often scores more.',
    ],
    controls: 'Tap or click a colour button. Keyboard: 1–4 pick the buttons from top left to bottom right.',
  },
});
