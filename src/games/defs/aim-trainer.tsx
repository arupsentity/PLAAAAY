import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback } from '../kit/ui';
import { useInterval } from '../kit/hooks';
import { nextTarget, targetSize, TOTAL, PENALTY_MS, type Target } from '../logic/aim-trainer';
import '../styles/reaction-quick.css';

function AimTrainer({ onFinish, best }: GameProps) {
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [target, setTarget] = useState<Target>(() => nextTarget(null, targetSize(0)));
  const [missFlash, setMissFlash] = useState(0);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);
  const [, setTick] = useState(0);
  const start = useRef(performance.now());
  const endAt = useRef<number | null>(null);
  const done = useRef(false);
  const missRef = useRef(0);

  useInterval(() => setTick((t) => t + 1), done.current ? null : 100);

  const hit = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (done.current) return;
    const n = hits + 1;
    setHits(n);
    setFb({ kind: 'ok', text: `Hit ${n}` });
    if (n >= TOTAL) {
      done.current = true;
      const now = performance.now();
      endAt.current = now;
      const raw = now - start.current;
      const penalty = missRef.current * PENALTY_MS;
      const avg = Math.round((raw + penalty) / TOTAL);
      onFinish({
        score: avg,
        display: `${avg} ms`,
        title: 'Targets cleared',
        detail: `${TOTAL} targets in ${(raw / 1000).toFixed(2)} s with ${missRef.current} miss${missRef.current === 1 ? '' : 'es'} (+${(penalty / 1000).toFixed(1)} s penalty).`,
      });
      return;
    }
    setTarget((t) => nextTarget(t, targetSize(n)));
  };

  const miss = () => {
    if (done.current) return;
    missRef.current += 1;
    setMisses(missRef.current);
    setMissFlash((m) => m + 1);
    setFb({ kind: 'bad', text: `Miss: +${PENALTY_MS / 1000} s` });
  };

  const elapsed = ((endAt.current ?? performance.now()) - start.current) / 1000;

  return (
    <Stack>
      <Hud
        items={[
          ['Hits', `${hits} / ${TOTAL}`],
          ['Time', `${elapsed.toFixed(1)} s`],
          ['Misses', misses],
          ['Best', best ? `${best} ms` : '—'],
        ]}
      />
      <div key={missFlash} className={`rq-arena ${missFlash ? 'rq-miss' : ''}`} onPointerDown={miss} role="application" aria-label="Aim arena">
        {!done.current && (
          <button
            key={hits}
            type="button"
            className="rq-target"
            aria-label={`Target ${hits + 1}`}
            onPointerDown={hit}
            style={{ left: `${target.x}%`, top: `${target.y}%`, width: `${target.d}%` }}
          />
        )}
      </div>
      <Feedback kind={fb?.kind}>{fb?.text ?? 'Hit the red targets as fast as you can.'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: AimTrainer,
  scoreOrder: 'lower',
  content: {
    intro:
      'Aim Trainer is a pointing drill. A single round target appears somewhere in the arena, and as soon as you hit it the next one appears somewhere else.\n\nThere are 25 targets in a run, they get a little smaller as you go, and clicking empty space costs you time. It rewards a quick, steady hand over wild flicking.',
    howTo: [
      'Press Play — the clock starts as soon as the first target appears.',
      'Click or tap the red-and-white target.',
      'A new target appears immediately in a different spot; keep going.',
      'Avoid clicking empty space: each miss adds 0.4 seconds.',
      'Hit all 25 targets to finish.',
    ],
    scoring: `Your score is the average time per target in milliseconds: total time plus ${PENALTY_MS} ms for every miss, divided by ${TOTAL}. Lower is better.`,
    why: 'Each target forces a fresh small decision about direction and distance, followed by a careful stop on a shrinking spot. Balancing speed against the miss penalty is the real test.',
    tips: [
      'Move your eyes to the new target first, then your hand — the cursor follows where you look.',
      'A slightly slower, accurate click beats two fast misses: one miss costs more than most hits.',
      'On a phone, use the thumb that is closest to most of the arena, or hold the phone flat and use a finger.',
      'Keep your wrist relaxed; tension makes you overshoot small targets late in the run.',
    ],
    controls: 'Click or tap the targets.',
  },
});
