import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, TimeBar, Feedback, C } from '../kit/ui';
import { useInterval, useKeyDown } from '../kit/hooks';
import '../styles/reaction-quick.css';

const DURATION_MS = 10_000;

function TapFrenzy({ onFinish, best }: GameProps) {
  const [taps, setTaps] = useState(0);
  const [started, setStarted] = useState(false);
  const [, setTick] = useState(0);
  const [pulse, setPulse] = useState(false);
  const startAt = useRef(0);
  const tapsRef = useRef(0);
  const done = useRef(false);

  const elapsed = started ? Math.min(DURATION_MS, performance.now() - startAt.current) : 0;

  const finish = () => {
    if (done.current) return;
    done.current = true;
    const n = tapsRef.current;
    onFinish({
      score: n,
      display: `${n} taps`,
      title: "Time's up",
      detail: `${n} taps in 10 seconds — ${(n / 10).toFixed(1)} taps per second.`,
    });
  };

  useInterval(
    () => {
      if (performance.now() - startAt.current >= DURATION_MS) finish();
      else setTick((t) => t + 1);
    },
    started && !done.current ? 50 : null,
  );

  const tap = () => {
    if (done.current) return;
    if (started && performance.now() - startAt.current >= DURATION_MS) {
      finish();
      return;
    }
    if (!started) {
      startAt.current = performance.now();
      setStarted(true);
    }
    tapsRef.current += 1;
    setTaps(tapsRef.current);
    setPulse((p) => !p);
  };

  useKeyDown((e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      tap();
    }
  });

  const secs = elapsed / 1000;
  const rate = secs > 0.3 ? taps / secs : 0;

  return (
    <Stack>
      <Hud
        items={[
          ['Taps', taps],
          ['Per second', rate ? rate.toFixed(1) : '—'],
          ['Time left', `${((DURATION_MS - elapsed) / 1000).toFixed(1)} s`],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={1 - elapsed / DURATION_MS} />
      <button
        type="button"
        className="rq-unbutton rq-pad"
        onPointerDown={tap}
        style={{ background: started ? (pulse ? C.violet : '#6a4cf0') : C.ink, touchAction: 'manipulation' }}
        aria-label="Tap pad"
      >
        <span className="rq-big-num">{taps}</span>
        <span style={{ fontSize: 16, opacity: 0.85 }}>{started ? 'Keep tapping!' : 'Tap to start the clock'}</span>
      </button>
      <Feedback kind="info">{started ? 'Two fingers taking turns can be faster than one.' : 'The 10 seconds begin on your first tap.'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: TapFrenzy,
  scoreOrder: 'higher',
  content: {
    intro:
      'Tap Frenzy is as simple as it gets: one big pad, ten seconds, and as many taps as you can fit in.\n\nThe clock does not start until your first tap, so you can settle your hand and pick your technique before you go.',
    howTo: [
      'Get your finger, fingers or mouse ready over the pad.',
      'Tap once to start the 10-second clock.',
      'Keep tapping as fast as you can until the time bar empties.',
      'Watch the taps-per-second figure to see how your pace holds up.',
    ],
    scoring: 'Your score is the total number of taps registered in 10 seconds. Higher is better. Holding a key down does not repeat — every tap must be a separate press.',
    why: 'Short bursts of maximum-speed tapping show how quickly you can repeat a simple movement, and how much you slow down as the seconds pass. Trying different techniques is half the fun.',
    tips: [
      'On a touch screen, alternate two fingers (index and middle) like a drum roll.',
      'Keep the movement small: lift your finger only just off the glass.',
      'Most people fade in the last few seconds — try to hold your rhythm to the end.',
      'On a computer, Space and Enter count too, but each press must be released before the next.',
    ],
    controls: 'Tap or click the pad. Keyboard: Space or Enter (no auto-repeat).',
  },
});
