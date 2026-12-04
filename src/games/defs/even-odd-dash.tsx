import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useAnimationFrame, useKeyDown } from '../kit/hooks';
import { LIVES, digitsFor, fallTimeFor, makeNumber, isEven } from '../logic/even-odd-dash';
import '../styles/reaction-quick.css';

/** Top of the number's box travels from 0 to the line, which sits at 86% of the area height. */
const LINE = 86;

function EvenOddDash({ onFinish, best }: GameProps) {
  const [num, setNum] = useState(() => makeNumber(1));
  const [y, setY] = useState(0); // 0 → 1 (landed)
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [result, setResult] = useState<'ok' | 'bad' | null>(null);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Even or odd? Answer before the number hits the line.' });
  const g = useRef({ y: 0, num, score: 0, lives: LIVES, paused: false, fall: fallTimeFor(0) });
  const timer = useRef<number>();
  const done = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const settle = (ok: boolean, msg: string) => {
    const s = g.current;
    s.paused = true;
    setResult(ok ? 'ok' : 'bad');
    if (ok) {
      s.score++;
      setScore(s.score);
    } else {
      s.lives--;
      setLives(s.lives);
    }
    setFb({ kind: ok ? 'ok' : 'bad', text: msg });
    timer.current = window.setTimeout(
      () => {
        if (s.lives <= 0) {
          if (done.current) return;
          done.current = true;
          onFinish({ score: s.score, display: `${s.score} correct`, title: 'Out of lives', detail: `You sorted ${s.score} number${s.score === 1 ? '' : 's'}, reaching ${digitsFor(s.score)}-digit numbers.` });
          return;
        }
        const n = makeNumber(digitsFor(s.score));
        s.num = n;
        s.y = 0;
        s.fall = fallTimeFor(s.score);
        setNum(n);
        setY(0);
        setResult(null);
        s.paused = false;
      },
      ok ? 220 : 700,
    );
  };

  useAnimationFrame((dt) => {
    const s = g.current;
    if (s.paused || done.current) return;
    s.y = Math.min(1, s.y + dt / s.fall);
    setY(s.y);
    if (s.y >= 1) settle(false, `It landed! ${s.num} is ${isEven(s.num) ? 'even' : 'odd'}.`);
  });

  const answer = (even: boolean) => {
    const s = g.current;
    if (s.paused || done.current) return;
    const right = isEven(s.num) === even;
    settle(right, right ? `${s.num} is ${even ? 'even' : 'odd'}.` : `No — ${s.num} is ${even ? 'odd' : 'even'}.`);
  };

  useKeyDown((e) => {
    const k = e.key.toLowerCase();
    if (k === 'e' || e.key === 'ArrowLeft') {
      e.preventDefault();
      answer(true);
    } else if (k === 'o' || e.key === 'ArrowRight') {
      e.preventDefault();
      answer(false);
    }
  });

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Lives', '●'.repeat(Math.max(0, lives)) + '○'.repeat(LIVES - Math.max(0, lives))],
          ['Best', best ?? '—'],
        ]}
      />
      <div className="rq-drop" aria-live="off">
        <div className="rq-drop-line" />
        <div
          className="rq-drop-num"
          style={{
            top: `calc(${y * LINE}% + ${(1 - y) * 1.6}em)`,
            borderColor: result === 'ok' ? C.ok : result === 'bad' ? C.bad : C.ink,
            color: result === 'ok' ? C.ok : result === 'bad' ? C.bad : C.ink,
          }}
        >
          {num}
        </div>
      </div>
      <div className="rq-pair">
        <button type="button" className="g-btn g-btn-choice" onPointerDown={() => answer(true)} style={{ background: C.sky, color: '#fff', touchAction: 'manipulation' }}>
          Even
        </button>
        <button type="button" className="g-btn g-btn-choice" onPointerDown={() => answer(false)} style={{ background: C.pink, color: '#fff', touchAction: 'manipulation' }}>
          Odd
        </button>
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: EvenOddDash,
  scoreOrder: 'higher',
  content: {
    intro:
      'Even or Odd drops one number at a time towards a red line. Before it lands, tap Even or Odd.\n\nNumbers start as single digits and gain a digit every five points, up to six digits long, and they fall faster as you go. Three mistakes and the game is over.',
    howTo: [
      'Watch the number falling from the top.',
      'Tap Even or Odd (or press E / O) before it touches the red line.',
      'A wrong answer or a number that lands costs one of your three lives.',
      'Every five points the numbers get one digit longer; they also fall a little faster after each point.',
    ],
    scoring: 'You score 1 point for every number you classify correctly before it lands. The game ends when all three lives are lost. Higher is better.',
    why: 'Only the last digit decides whether a number is even or odd, but long numbers tempt you to read the whole thing. Learning to jump straight to the end is what keeps you ahead as the speed rises.',
    tips: [
      'Look only at the last digit: 0, 2, 4, 6 and 8 mean even; 1, 3, 5, 7 and 9 mean odd.',
      'Keep your eyes on the right-hand end of the number, where the last digit is.',
      'Zero is even — it does turn up in the early single-digit rounds.',
      'Rest one finger on each button so you never have to move your hand.',
    ],
    controls: 'Tap Even / Odd. Keyboard: E or ← for Even, O or → for Odd.',
  },
});
