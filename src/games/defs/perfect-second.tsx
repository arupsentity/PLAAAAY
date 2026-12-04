import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Prompt, C } from '../kit/ui';
import { useAnimationFrame, useKeyDown } from '../kit/hooks';
import { randInt } from '../kit/rng';
import '../styles/reaction-quick.css';

const ROUNDS = 5;
const VISIBLE_MS = 1500;

type Phase = 'ready' | 'running' | 'result';

/** Targets between 3.0 and 8.0 seconds in half-second steps, in ms. */
const makeTargets = () => Array.from({ length: ROUNDS }, () => randInt(6, 16) * 500);

function PerfectTimer({ onFinish, best }: GameProps) {
  const [targets] = useState(makeTargets);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [shown, setShown] = useState(0); // stopwatch reading while visible
  const [errors, setErrors] = useState<number[]>([]);
  const [lastActual, setLastActual] = useState(0);
  const startAt = useRef(0);
  const done = useRef(false);

  useAnimationFrame(() => {
    const e = performance.now() - startAt.current;
    setShown(Math.min(e, VISIBLE_MS));
  }, phase === 'running' && shown < VISIBLE_MS);

  const target = targets[round];
  const total = errors.reduce((a, b) => a + b, 0);

  const act = () => {
    if (done.current) return;
    if (phase === 'ready') {
      startAt.current = performance.now();
      setShown(0);
      setPhase('running');
    } else if (phase === 'running') {
      const actual = Math.round(performance.now() - startAt.current);
      setLastActual(actual);
      setErrors((e) => [...e, Math.abs(actual - target)]);
      setPhase('result');
    } else if (round + 1 < ROUNDS) {
      setRound((r) => r + 1);
      setPhase('ready');
    } else {
      done.current = true;
      onFinish({
        score: total,
        display: `${total} ms`,
        title: 'Total timing error',
        detail: `Your errors per round: ${errors.map((e) => `${(e / 1000).toFixed(2)} s`).join(', ')}. Average ${Math.round(total / ROUNDS)} ms off.`,
      });
    }
  };

  useKeyDown((e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      act();
    }
  });

  const lastErr = errors[errors.length - 1] ?? 0;
  const diff = lastActual - target;
  const visible = phase === 'running' && shown < VISIBLE_MS;

  return (
    <Stack>
      <Hud
        items={[
          ['Round', `${round + 1} / ${ROUNDS}`],
          ['Total error', `${total} ms`],
          ['Best', best !== null ? `${best} ms` : '—'],
        ]}
      />
      <div style={{ textAlign: 'center' }}>
        <div className="g-muted">Target</div>
        <Prompt size="xl">{(target / 1000).toFixed(1)} s</Prompt>
      </div>
      <div className="rq-watch" style={{ opacity: phase === 'result' || visible ? 1 : phase === 'running' ? 0 : 0.35, color: phase === 'result' ? (lastErr <= 150 ? C.ok : lastErr <= 500 ? C.orange : C.bad) : C.ink }}>
        {phase === 'result' ? (lastActual / 1000).toFixed(2) : phase === 'running' ? (shown / 1000).toFixed(2) : '0.00'}
      </div>
      <button
        type="button"
        className="g-btn g-btn-primary"
        onPointerDown={(e) => {
          if (e.button === 0) act();
        }}
        style={{ minWidth: 200, minHeight: 64, fontSize: 22, touchAction: 'manipulation', background: phase === 'running' ? C.coral : undefined }}
      >
        {phase === 'ready' ? 'Start' : phase === 'running' ? 'Stop' : round + 1 < ROUNDS ? 'Next round' : 'See result'}
      </button>
      <Feedback kind={phase === 'result' ? (lastErr <= 250 ? 'ok' : 'bad') : 'info'}>
        {phase === 'ready' && 'Press Start, then Stop when you think the target time has passed.'}
        {phase === 'running' && (visible ? 'Counting…' : 'The clock is hidden — keep counting in your head.')}
        {phase === 'result' && `${Math.abs(diff)} ms ${diff >= 0 ? 'late' : 'early'}.`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PerfectTimer,
  scoreOrder: 'lower',
  content: {
    intro:
      'Perfect Timer tests your sense of time without a clock to lean on. Each round gives you a target between 3 and 8 seconds; you start a stopwatch and try to stop it exactly on that mark.\n\nThe catch is that the stopwatch fades away after a second and a half, so most of the counting happens in your head.',
    howTo: [
      'Read the target time at the top of the round.',
      'Press Start. The stopwatch runs visibly for 1.5 seconds, then disappears.',
      'Press Stop when you believe the target time has passed.',
      'See how early or late you were, then move on to the next round. There are five rounds.',
    ],
    scoring: 'For each round the error is the gap between your stop time and the target, in milliseconds, early or late. Your score is the total error across all five rounds. Lower is better.',
    why: 'Holding a steady internal beat for several seconds is surprisingly tricky, and most people drift consistently early or late. The visible start gives you a reference tempo you then have to carry on your own.',
    tips: [
      'Use the visible 1.5 seconds to lock on to the tempo of the hundredths flying past, then count steadily.',
      'Count in half-seconds ("one-and-two-and…") for finer control over targets like 5.5 s.',
      'Check whether you were early or late each round and adjust the next one accordingly.',
      'Avoid tapping your foot to a song in your head — songs rarely run at one beat per second.',
    ],
    controls: 'Tap or click the Start / Stop button. Keyboard: Space or Enter.',
  },
});
