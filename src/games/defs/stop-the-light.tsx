import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useAnimationFrame, useKeyDown } from '../kit/hooks';
import { randInt } from '../kit/rng';
import '../styles/reaction-quick.css';

const N = 24;
const LIVES = 3;
const START_SPEED = 7; // lamps per second
const SPEED_STEP = 1.1;
const MAX_SPEED = 24;

/** A target lamp at least 8 lamps ahead of the light (clockwise). */
const newTarget = (from: number) => (from + randInt(8, N - 4)) % N;

function StopTheLight({ onFinish, best }: GameProps) {
  const [lit, setLit] = useState(0);
  const [target, setTarget] = useState(() => newTarget(0));
  const [hits, setHits] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [result, setResult] = useState<'ok' | 'bad' | null>(null);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap when the light reaches the ringed lamp.' });
  const pos = useRef(0);
  const speed = useRef(START_SPEED);
  const paused = useRef(false);
  const targetRef = useRef(target);
  const hitsRef = useRef(0);
  const livesRef = useRef(LIVES);
  const timer = useRef<number>();
  const done = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useAnimationFrame((dt) => {
    if (paused.current || done.current) return;
    pos.current = (pos.current + speed.current * dt) % N;
    const i = Math.floor(pos.current) % N;
    setLit((l) => (l === i ? l : i));
  });

  const stop = () => {
    if (paused.current || done.current) return;
    paused.current = true;
    const i = Math.floor(pos.current) % N;
    setLit(i);
    const ok = i === targetRef.current;
    setResult(ok ? 'ok' : 'bad');
    if (ok) {
      hitsRef.current += 1;
      setHits(hitsRef.current);
      speed.current = Math.min(MAX_SPEED, speed.current + SPEED_STEP);
      setFb({ kind: 'ok', text: `Hit! Speed up to ${speed.current.toFixed(1)} lamps/s.` });
    } else {
      livesRef.current -= 1;
      setLives(livesRef.current);
      const off = Math.min((i - targetRef.current + N) % N, (targetRef.current - i + N) % N);
      setFb({ kind: 'bad', text: `Missed by ${off} lamp${off === 1 ? '' : 's'}.` });
    }
    timer.current = window.setTimeout(() => {
      if (livesRef.current <= 0) {
        if (done.current) return;
        done.current = true;
        const h = hitsRef.current;
        onFinish({ score: h, display: `${h} hit${h === 1 ? '' : 's'}`, title: 'Out of lives', detail: `You stopped the light on target ${h} time${h === 1 ? '' : 's'}, reaching ${speed.current.toFixed(1)} lamps per second.` });
        return;
      }
      const t = newTarget(i);
      targetRef.current = t;
      setTarget(t);
      setResult(null);
      paused.current = false;
    }, 650);
  };

  useKeyDown((e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      stop();
    }
  });

  const lamps = Array.from({ length: N }, (_, k) => {
    const a = (k / N) * Math.PI * 2 - Math.PI / 2;
    return { k, x: 100 + Math.cos(a) * 80, y: 100 + Math.sin(a) * 80 };
  });
  const litColour = result === 'ok' ? C.ok : result === 'bad' ? C.bad : C.sun;

  return (
    <Stack>
      <Hud
        items={[
          ['Hits', hits],
          ['Lives', '●'.repeat(lives) + '○'.repeat(LIVES - lives)],
          ['Best', best ?? '—'],
        ]}
      />
      <button type="button" className="rq-unbutton rq-square" onPointerDown={stop} aria-label="Stop the light" style={{ touchAction: 'manipulation', width: 'min(100%, 52vh)' }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label="Ring of lamps">
          <circle cx="100" cy="100" r="96" fill={C.ink} />
          {lamps.map(({ k, x, y }) => (
            <g key={k}>
              {k === target && <circle cx={x} cy={y} r="11.5" fill="none" stroke={C.mint} strokeWidth="3" />}
              <circle cx={x} cy={y} r="7" fill={k === lit ? litColour : k === target ? '#2c5a55' : '#3b335f'} />
              {k === lit && <circle cx={x} cy={y} r="10" fill={litColour} opacity="0.35" />}
            </g>
          ))}
          <text x="100" y="96" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="800">
            {hits}
          </text>
          <text x="100" y="118" textAnchor="middle" fill="#fff" opacity="0.7" fontSize="11">
            TAP TO STOP
          </text>
        </svg>
      </button>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: StopTheLight,
  scoreOrder: 'higher',
  content: {
    intro:
      'Stop the Light is a timing game on a ring of 24 lamps. A single light chases round the ring, and one lamp is circled in green as the target.\n\nTap at the moment the light is on the target to score. Every hit makes the light run faster, and three misses end the game.',
    howTo: [
      'Watch the light travel clockwise around the ring.',
      'Tap anywhere on the ring (or press Space) when the light sits on the green-circled lamp.',
      'A hit speeds the light up and moves the target; a miss costs one of your three lives.',
      'The game ends when all three lives are gone.',
    ],
    scoring: 'Your score is the number of times you stopped the light exactly on the target lamp. Higher is better.',
    why: 'You cannot react to the light arriving — by then it has gone. Success comes from predicting the arrival from the light’s speed, which changes after every hit.',
    tips: [
      'Watch the two or three lamps before the target and start your tap as the light enters them.',
      'Each hit adds about one lamp per second, so retime yourself after every success.',
      'Keep your finger resting on the screen or key so the tap itself is quick and consistent.',
      'If you keep stopping one lamp late, tap a touch earlier rather than staring harder.',
    ],
    controls: 'Tap or click the ring. Keyboard: Space or Enter.',
  },
});
