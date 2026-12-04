import { useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Feedback, Hud, Prompt, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown, useTimeout } from '../kit/hooks';
import { makeSumProblem, type SumProblem } from '../logic/quick-sums';
import '../styles/number-word.css';

const DURATION = 60;

function QuickSums({ onFinish, best }: GameProps) {
  const [problem, setProblem] = useState<SumProblem>(() => makeSumProblem(0));
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [skips, setSkips] = useState(0);
  const [flash, setFlash] = useState<{ kind: 'ok' | 'bad'; id: number } | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Type the answer — it submits itself.' });
  const done = useRef(false);

  const finish = (r: GameResult) => {
    if (done.current) return;
    done.current = true;
    onFinish(r);
  };

  const left = useCountdown(DURATION, () =>
    finish({
      score,
      display: `${score} correct`,
      title: "Time's up",
      detail: `You solved ${score} sum${score === 1 ? '' : 's'} in 60 seconds with ${misses} wrong attempt${misses === 1 ? '' : 's'} and ${skips} skipped.`,
    }),
  );
  const over = left <= 0;

  useTimeout(() => setFlash(null), flash ? 350 : null, [flash?.id]);

  const submit = (value: string) => {
    if (over || value === '') return;
    if (Number(value) === problem.answer) {
      const next = score + 1;
      setScore(next);
      setMsg({ kind: 'ok', text: `${problem.text} = ${problem.answer}` });
      setFlash({ kind: 'ok', id: Date.now() });
      setProblem(makeSumProblem(next));
    } else {
      setMisses((m) => m + 1);
      setMsg({ kind: 'bad', text: `${value} is not right — try again.` });
      setFlash({ kind: 'bad', id: Date.now() });
    }
    setTyped('');
  };

  const press = (d: string) => {
    if (over) return;
    const v = (typed + d).replace(/^0+(?=\d)/, '');
    if (v.length > 4) return;
    if (v.length >= String(problem.answer).length) submit(v);
    else setTyped(v);
  };
  const back = () => setTyped((t) => t.slice(0, -1));
  const skip = () => {
    if (over) return;
    setSkips((s) => s + 1);
    setMsg({ kind: 'info', text: `Skipped: ${problem.text} = ${problem.answer}` });
    setProblem(makeSumProblem(score));
    setTyped('');
  };

  useKeyDown((e) => {
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') {
      e.preventDefault();
      back();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit(typed);
    }
  }, !over);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return (
    <Stack gap={10}>
      <Hud items={[['Score', score], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <Prompt size="xl">{problem.text} =</Prompt>
      <div className={`nw-answer ${flash?.kind ?? ''}`} aria-label="Your answer">
        {typed || ' '}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
      <div className="nw-keypad">
        {keys.map((k) => (
          <button key={k} type="button" onPointerDown={() => press(k)} disabled={over}>
            {k}
          </button>
        ))}
        <button type="button" className="nw-key-fn" onPointerDown={back} disabled={over} aria-label="Delete last digit">
          Del
        </button>
        <button type="button" onPointerDown={() => press('0')} disabled={over}>
          0
        </button>
        <button type="button" className="nw-key-fn" onClick={skip} disabled={over}>
          Skip
        </button>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: QuickSums,
  scoreOrder: 'higher',
  content: {
    intro:
      'Quick Sums is a one-minute mental arithmetic sprint. A sum appears, you key in the answer, and the next one arrives the moment you get it right.\n\nThe early questions are single-digit additions, but they do not stay that way: subtraction, times tables, division and two-digit numbers join in as your score climbs.',
    howTo: [
      'Press Play and the 60-second clock starts straight away.',
      'Type the answer on the keypad or with your keyboard digits.',
      'As soon as you have typed as many digits as the answer has, it is checked automatically.',
      'A wrong answer clears the box so you can try the same sum again; Skip moves on if you are stuck.',
      'Keep going until the clock runs out.',
    ],
    scoring: 'You score one point for every sum answered correctly within 60 seconds. Wrong attempts and skips cost nothing but time. Higher is better.',
    why: 'Fast, accurate arithmetic depends on recalling number facts rather than working them out from scratch. Because the questions get harder as you improve, the game keeps pushing at the edge of what you can do comfortably in your head.',
    tips: [
      'For additions like 47 + 38, add the tens first (70), then the units (15), then combine.',
      'Subtracting 9 or 19? Take away 10 or 20 and add one back.',
      'A skip costs a second; staring at a sum you cannot crack costs far more.',
      'On a keyboard, keep your fingers on the number row and watch only the sum.',
    ],
    controls: 'Tap the keypad or click it. Keyboard: digits 0–9, Backspace to delete, Enter to submit.',
  },
});
