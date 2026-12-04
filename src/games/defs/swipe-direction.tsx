import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, fmtTime, C } from '../kit/ui';
import { useCountdown, useKeyDown, useSwipe, type SwipeDir } from '../kit/hooks';
import { pick, chance } from '../kit/rng';
import '../styles/reaction-quick.css';

const DURATION = 30;
const DIRS: SwipeDir[] = ['up', 'right', 'down', 'left'];
const ANGLE: Record<SwipeDir, number> = { right: 0, down: 90, left: 180, up: 270 };
const OPPOSITE: Record<SwipeDir, SwipeDir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
const KEY_DIR: Record<string, SwipeDir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const ARROW_GLYPH: Record<SwipeDir, string> = { up: '↑', down: '↓', left: '←', right: '→' };

interface Prompt {
  dir: SwipeDir;
  reverse: boolean;
  id: number;
}

function SwipeDirection({ onFinish, best }: GameProps) {
  const idRef = useRef(0);
  const makePrompt = (correct: number, prev?: Prompt): Prompt => {
    let dir = pick(DIRS);
    if (prev && dir === prev.dir && chance(0.6)) dir = pick(DIRS.filter((d) => d !== prev.dir));
    // Reverse (coral) arrows become more common as you score.
    const pRev = Math.min(0.45, 0.15 + correct * 0.015);
    return { dir, reverse: correct >= 2 && chance(pRev), id: ++idRef.current };
  };
  const [p, setP] = useState<Prompt>(() => makePrompt(0));
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Swipe the way the arrow points. Coral arrow? Swipe the opposite way!' });
  const st = useRef({ score: 0, correct: 0, wrong: 0 });
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = st.current;
    onFinish({ score: s.score, display: `${s.score} points`, title: "Time's up", detail: `${s.correct} correct and ${s.wrong} wrong in ${DURATION} seconds.` });
  });

  const respond = (d: SwipeDir) => {
    if (done.current) return;
    const s = st.current;
    const want = p.reverse ? OPPOSITE[p.dir] : p.dir;
    if (d === want) {
      s.correct++;
      s.score++;
      setFlash('ok');
      setFb({ kind: 'ok', text: p.reverse ? 'Nice — opposite way!' : 'Correct' });
    } else {
      s.wrong++;
      s.score = Math.max(0, s.score - 1);
      setFlash('bad');
      setFb({ kind: 'bad', text: p.reverse ? `Coral means opposite: that was ${want}.` : `That arrow pointed ${want}.` });
    }
    setScore(s.score);
    setP((prev) => makePrompt(s.correct, prev));
  };

  const swipe = useSwipe(respond);
  useKeyDown((e) => {
    const d = KEY_DIR[e.key];
    if (d) {
      e.preventDefault();
      respond(d);
    }
  });

  const colour = p.reverse ? C.coral : C.violet;

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Time', fmtTime(left)],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={left / DURATION} />
      <div key={p.id} className={`rq-swipe ${flash === 'ok' ? 'rq-flash-ok' : flash === 'bad' ? 'rq-flash-bad' : ''}`} {...swipe} role="application" aria-label="Swipe area">
        <svg viewBox="0 0 100 100" style={{ width: 'min(55%, 160px)', transform: `rotate(${ANGLE[p.dir]}deg)` }} role="img" aria-label={`${p.reverse ? 'Coral' : 'Purple'} arrow pointing ${p.dir}`}>
          <path d="M10 38 H55 V16 L92 50 L55 84 V62 H10 Z" fill={colour} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="rq-dpad">
        <span />
        <button type="button" className="g-btn g-btn-ghost" onClick={() => respond('up')} aria-label="Up">
          {ARROW_GLYPH.up}
        </button>
        <span />
        {(['left', 'down', 'right'] as SwipeDir[]).map((d) => (
          <button key={d} type="button" className="g-btn g-btn-ghost" onClick={() => respond(d)} aria-label={d}>
            {ARROW_GLYPH[d]}
          </button>
        ))}
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: SwipeDirection,
  scoreOrder: 'higher',
  content: {
    intro:
      'Swipe Direction flashes up one big arrow at a time, and you swipe the way it points. Simple enough — until a coral-red arrow appears, which means you must swipe the opposite way.\n\nYou have 30 seconds, and the reversed arrows become more frequent the better you do.',
    howTo: [
      'Look at the arrow in the box.',
      'If it is purple, swipe in the direction it points (or press that arrow key, or tap the matching button).',
      'If it is coral red, swipe the opposite way: a coral up-arrow means swipe down.',
      'A new arrow appears straight after each answer. Keep going until the time runs out.',
    ],
    scoring: 'Each correct swipe scores 1 point and each wrong swipe loses 1 point (the score never goes below zero). Higher is better.',
    why: 'Following an arrow is almost automatic, so the coral arrows make you override a reflex on the spot. Switching between the two rules at speed is what makes the game tricky.',
    tips: [
      'Check the colour before the direction — that tells you which rule applies.',
      'Short, firm swipes work best; a long, curving swipe can be read as the wrong direction.',
      'On a computer the arrow keys are faster and more precise than swiping with a mouse.',
      'A wrong answer costs a point, so a split-second check is usually worth it.',
    ],
    controls: 'Swipe on the box (touch or mouse drag), tap the arrow buttons, or use the keyboard arrow keys.',
  },
});
