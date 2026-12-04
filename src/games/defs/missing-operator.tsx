import { Fragment, useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Feedback, Hud, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown, useTimeout } from '../kit/hooks';
import { MOPS, checkOps, makeMissingQ, type MOp, type MissingQ } from '../logic/missing-operator';
import '../styles/number-word.css';

const DURATION = 60;

function MissingOperator({ onFinish, best }: GameProps) {
  const [q, setQ] = useState<MissingQ>(() => makeMissingQ(0));
  const [filled, setFilled] = useState<MOp[]>([]);
  const [verdict, setVerdict] = useState<'ok' | 'bad' | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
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
      detail: `${correct} equations completed and ${wrong} missed in 60 seconds.`,
    }),
  );
  const over = left <= 0;

  useTimeout(
    () => {
      setQ(makeMissingQ(correct));
      setFilled([]);
      setVerdict(null);
    },
    verdict === null ? null : verdict === 'ok' ? 450 : 1500,
    [verdict],
  );

  const put = (o: MOp) => {
    if (over || verdict !== null) return;
    const next = [...filled, o];
    setFilled(next);
    if (next.length < q.nums.length - 1) return;
    if (checkOps(q, next)) {
      setCorrect((c) => c + 1);
      setVerdict('ok');
    } else {
      setWrong((w) => w + 1);
      setVerdict('bad');
    }
  };
  const clear = () => {
    if (verdict === null) setFilled([]);
  };

  useKeyDown((e) => {
    const map: Record<string, MOp> = { '+': '+', '-': '−', '*': '×', x: '×', '/': '÷' };
    const o = map[e.key];
    if (o) {
      e.preventDefault();
      put(o);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      clear();
    }
  }, !over);

  const slots = q.nums.length - 1;
  const shown = verdict === 'bad' ? q.answer : filled;
  return (
    <Stack gap={14}>
      <Hud items={[['Correct', correct], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <p className="g-muted" style={{ margin: 0 }}>
        {slots > 1 ? 'Fill both gaps (× and ÷ are worked out before + and −).' : 'Which operator makes it true?'}
      </p>
      <div className="nw-expr" aria-live="polite" style={{ padding: '10px 0' }}>
        {q.nums.map((n, i) => (
          <Fragment key={i}>
            {n}
            {i < slots && (
              <span className={`nw-slot-op ${shown[i] ? 'filled' : ''} ${verdict === 'bad' ? 'ok' : verdict ?? ''}`}>{shown[i] ?? '?'}</span>
            )}
          </Fragment>
        ))}
        {' = '}
        {q.result}
      </div>
      <div className="nw-ops">
        {MOPS.map((o) => (
          <button key={o} type="button" className="g-btn g-btn-choice" onPointerDown={() => put(o)} disabled={over || verdict !== null} aria-label={`Operator ${o}`}>
            {o}
          </button>
        ))}
      </div>
      <Feedback kind={verdict ?? 'info'}>
        {verdict === 'ok' ? 'Correct' : verdict === 'bad' ? `Not quite: it was ${q.answer.join(' and ')}, shown in green.` : slots > 1 && filled.length ? 'Now the second gap.' : ' '}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: MissingOperator,
  scoreOrder: 'higher',
  content: {
    intro:
      'Missing Operator shows an equation with a gap where the sign should be, such as 8 ? 4 = 32. Choose plus, minus, times or divide to make it true.\n\nEvery equation is checked so that exactly one choice works. After a few correct answers, equations with two gaps appear, and normal precedence rules apply: multiplication and division are done before addition and subtraction.',
    howTo: [
      'Read the equation and the result on the right.',
      'Tap the operator that fills the gap correctly.',
      'For two-gap equations, fill the left gap first, then the right one; the answer is checked once both are filled.',
      'A wrong choice reveals the correct operator(s) and moves you on.',
      'Answer as many as you can in 60 seconds.',
    ],
    scoring: 'You score one point for each equation completed correctly in 60 seconds. A wrong answer scores nothing. Higher is better.',
    why: 'Rather than computing a result, you test four possible calculations against a known answer, which builds a feel for how big a sum, difference, product or quotient should be. The two-gap equations add the extra step of remembering the order of operations.',
    tips: [
      'If the result is bigger than both numbers, it is usually + or ×. If it is smaller, try − or ÷.',
      'Check the last digit: 7 ? 6 = 42 ends in 2, which only × produces here.',
      'In two-gap equations, a × or ÷ binds the two numbers around it first; work that part out before the rest.',
      'Take a moment over two-gap equations: they score the same as one-gap ones, and a slip costs you the point.',
    ],
    controls: 'Tap or click an operator. Keyboard: + - * (or x) / to choose, Backspace clears a half-filled answer.',
  },
});
