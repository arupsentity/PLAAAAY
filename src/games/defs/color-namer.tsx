import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, Choices, fmtTime, C, GAME_COLORS } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makeQuestion, TRICK_FROM, type ColourQuestion } from '../logic/color-namer';
import '../styles/reaction-quick.css';

const DURATION = 45;
const N = GAME_COLORS.length;

function ColourNamer({ onFinish, best }: GameProps) {
  const [round, setRound] = useState(0);
  const [q, setQ] = useState<ColourQuestion>(() => makeQuestion(0, N, null));
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Name the colour of the big swatch.' });
  const st = useRef({ correct: 0, answered: 0 });
  const timer = useRef<number>();
  const done = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = st.current;
    onFinish({ score: s.correct, display: `${s.correct} correct`, title: "Time's up", detail: `You named ${s.correct} of ${s.answered} colours correctly.` });
  });

  const choose = (o: number) => {
    if (picked !== null || done.current) return;
    const s = st.current;
    s.answered++;
    setPicked(o);
    const ok = o === q.answer;
    if (ok) {
      s.correct++;
      setScore(s.correct);
      setFb({ kind: 'ok', text: `${GAME_COLORS[q.answer].name} — correct.` });
    } else setFb({ kind: 'bad', text: `That swatch was ${GAME_COLORS[q.answer].name.toLowerCase()}.` });
    timer.current = window.setTimeout(() => {
      const next = round + 1;
      setRound(next);
      setQ(makeQuestion(next, N, q.answer));
      setPicked(null);
      if (next === TRICK_FROM) setFb({ kind: 'info', text: 'Careful: the labels are now printed in the wrong colours.' });
    }, ok ? 300 : 800);
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= 4) choose(q.options[k - 1]);
  });

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Round', round + 1],
          ['Time', fmtTime(left)],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={left / DURATION} />
      <div className="rq-swatch" style={{ background: GAME_COLORS[q.answer].hex }} role="img" aria-label="Colour swatch" />
      <Choices
        options={q.options}
        render={(o, i) => (
          <span className="rq-color-label" style={{ color: q.inks ? GAME_COLORS[q.inks[i]].hex : C.ink }}>
            {GAME_COLORS[o].name}
          </span>
        )}
        onPick={(o) => choose(o)}
        stateOf={(o) => (picked !== null ? (o === q.answer ? 'ok' : o === picked ? 'bad' : undefined) : undefined)}
      />
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: ColourNamer,
  scoreOrder: 'higher',
  content: {
    intro:
      'Colour Namer shows a large swatch of colour and four colour names. Tap the name that matches the swatch — as many as you can in 45 seconds.\n\nIt starts gently, but from the eighth swatch onwards the names are printed in the wrong inks, and one of them is always printed in the swatch’s own colour to lure you in.',
    howTo: [
      'Look at the big swatch.',
      'Tap the button with the matching colour name (or press 1–4).',
      'From round 8, read the words and ignore the colour they are printed in.',
      'Keep going until the 45 seconds are up.',
    ],
    scoring: 'You score 1 point for each colour named correctly. Wrong answers do not lose points but add a short pause. Higher is better.',
    why: 'Reading a word is so automatic that its ink colour can pull your answer off course. Once the labels turn misleading, the game becomes a test of reading the word while ignoring the colour you see.',
    tips: [
      'Name the swatch in your head first, then look for that word.',
      'In the tricky rounds the label that matches the swatch colour is always a trap — read the word instead.',
      'Keep your eyes moving from the swatch straight to the words, not to the brightest button.',
      'The same colour is never shown twice in a row.',
    ],
    controls: 'Tap or click a colour name. Keyboard: 1–4 for the options, left to right, top to bottom.',
  },
});
