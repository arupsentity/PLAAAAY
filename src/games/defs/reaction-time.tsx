import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Prompt, Stack, C } from '../kit/ui';
import { rand } from '../kit/rng';

const ROUNDS = 5;
type Phase = 'wait' | 'go' | 'early' | 'shown';

function ReactionTime({ onFinish, best }: GameProps) {
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<Phase>('wait');
  const [times, setTimes] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const goAt = useRef(0);
  const timer = useRef<number>();

  // Arm a random delay whenever we enter the waiting phase.
  useEffect(() => {
    if (phase !== 'wait') return;
    timer.current = window.setTimeout(() => {
      goAt.current = performance.now();
      setPhase('go');
    }, rand(1200, 3800));
    return () => window.clearTimeout(timer.current);
  }, [phase, round]);

  const press = () => {
    if (phase === 'wait') {
      window.clearTimeout(timer.current);
      setPhase('early');
    } else if (phase === 'go') {
      const t = Math.round(performance.now() - goAt.current);
      const next = [...times, t];
      setTimes(next);
      setLast(t);
      if (next.length >= ROUNDS) {
        const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
        onFinish({ score: avg, display: `${avg} ms`, title: 'Average reaction', detail: `Your five times: ${next.join(', ')} ms. Fastest: ${Math.min(...next)} ms.` });
      } else setPhase('shown');
    } else {
      // 'early' or 'shown' → next attempt
      if (phase === 'shown') setRound((r) => r + 1);
      setPhase('wait');
    }
  };

  const bg = phase === 'go' ? C.mint : phase === 'early' ? C.coral : phase === 'shown' ? C.violet : C.ink;
  const text =
    phase === 'wait' ? 'Wait for green…' : phase === 'go' ? 'TAP!' : phase === 'early' ? 'Too soon! Tap to retry this round.' : `${last} ms — tap for the next round`;

  return (
    <Stack>
      <Hud items={[['Round', `${Math.min(round, ROUNDS)} / ${ROUNDS}`], ['Last', last ? `${last} ms` : '—'], ['Best avg', best ? `${best} ms` : '—']]} />
      <button
        type="button"
        onPointerDown={press}
        onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), press())}
        className="g-tapzone"
        style={{ background: bg, color: '#fff' }}
        aria-label="Reaction pad"
      >
        <Prompt size="lg">{text}</Prompt>
      </button>
    </Stack>
  );
}

export default defineGame({
  Component: ReactionTime,
  scoreOrder: 'lower',
  content: {
    intro:
      'Reaction Time measures how quickly you respond to a simple visual signal. The pad stays dark for a random moment, then flashes green — your job is to tap the instant it changes.\n\nYou get five attempts and your average becomes your score, so one lucky tap is not enough. Consistency wins.',
    howTo: [
      'Press Play, then watch the dark pad.',
      'When it turns green, tap or click it as fast as you can (Space and Enter also work).',
      'If you tap before it turns green, that attempt restarts — no penalty, but no shortcut either.',
      'Complete five rounds to see your average.',
    ],
    scoring: 'Your score is the average of five reaction times in milliseconds. Lower is better, and your best average is saved on this device.',
    why: 'Simple reaction time combines how fast your eyes register a change and how fast your hand responds. Because the delay is random, you cannot predict the signal — you have to stay alert and relaxed at the same time.',
    tips: [
      'Rest your finger lightly on the screen or mouse button instead of hovering high above it.',
      'Look at the centre of the pad, not the edges.',
      'Do not try to guess the timing; the delay is random every round.',
      'Play a few warm-up runs — most people speed up after the first attempts.',
    ],
    controls: 'Tap, click, or press Space / Enter.',
  },
});
