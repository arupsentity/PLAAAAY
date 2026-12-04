import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { randInt } from '../kit/rng';
import '../styles/brain-memory.css';

const PADS = [
  { name: 'Red', hex: '#E5402E' },
  { name: 'Blue', hex: '#2F7BFF' },
  { name: 'Green', hex: '#14A866' },
  { name: 'Yellow', hex: '#F5B800' },
];
type Phase = 'play' | 'input' | 'good' | 'over';

function EchoPads({ onFinish, best }: GameProps) {
  const [seq, setSeq] = useState<number[]>(() => [randInt(0, 3)]);
  const [phase, setPhase] = useState<Phase>('play');
  const [lit, setLit] = useState<number | null>(null);
  const [pos, setPos] = useState(0);
  const [wrongPad, setWrongPad] = useState<number | null>(null);
  const posRef = useRef(0);
  const flashTimer = useRef(0);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  // Play the sequence back.
  useEffect(() => {
    if (phase !== 'play') return;
    const on = Math.max(260, 560 - seq.length * 22);
    const off = 170;
    const ids: number[] = [];
    seq.forEach((p, i) => {
      const start = 700 + i * (on + off);
      ids.push(window.setTimeout(() => setLit(p), start));
      ids.push(window.setTimeout(() => setLit(null), start + on));
    });
    ids.push(
      window.setTimeout(() => {
        posRef.current = 0;
        setPos(0);
        setPhase('input');
      }, 700 + seq.length * (on + off)),
    );
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [phase, seq]);

  // After a correct round, add a step and play again.
  useEffect(() => {
    if (phase !== 'good') return;
    const id = window.setTimeout(() => {
      setSeq((s) => [...s, randInt(0, 3)]);
      setPhase('play');
    }, 600);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Game over: show the mistake briefly, then finish.
  useEffect(() => {
    if (phase !== 'over') return;
    const id = window.setTimeout(() => {
      if (done.current) return;
      done.current = true;
      const reached = seq.length - 1;
      finRef.current({
        score: reached,
        display: `${reached} step${reached === 1 ? '' : 's'}`,
        title: 'Sequence broken',
        detail: reached > 0 ? `You repeated a sequence of ${reached} without a slip, and went wrong on step ${posRef.current + 1} of ${seq.length}.` : 'The very first step tripped you up. Watch the pads closely and try again.',
      });
    }, 1200);
    return () => window.clearTimeout(id);
  }, [phase, seq.length]);

  useEffect(() => () => window.clearTimeout(flashTimer.current), []);

  const press = (p: number) => {
    if (phase !== 'input') return;
    window.clearTimeout(flashTimer.current);
    setLit(p);
    flashTimer.current = window.setTimeout(() => setLit(null), 200);
    if (p !== seq[posRef.current]) {
      setWrongPad(p);
      setPhase('over');
      return;
    }
    posRef.current++;
    setPos(posRef.current);
    if (posRef.current >= seq.length) setPhase('good');
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= 4) press(k - 1);
  });

  const msg =
    phase === 'play'
      ? 'Watch the sequence…'
      : phase === 'input'
        ? `Your turn: ${pos} / ${seq.length}`
        : phase === 'good'
          ? 'Correct! One more step…'
          : `Wrong pad: it was ${PADS[seq[posRef.current]].name}`;

  return (
    <Stack>
      <Hud items={[['Length', seq.length], ['Completed', phase === 'good' ? seq.length : seq.length - 1], ['Best', best ?? '—']]} />
      <div className="bm-pads">
        {PADS.map((p, i) => {
          const isLit = lit === i || (phase === 'over' && i === seq[posRef.current]);
          return (
            <button
              key={p.name}
              type="button"
              className={`bm-pad ${isLit ? 'lit' : ''}`}
              style={{
                background: p.hex,
                boxShadow: isLit ? `0 0 0 4px #fff, 0 0 26px 6px ${p.hex}` : undefined,
                outline: phase === 'over' && wrongPad === i ? '4px solid #17133A' : undefined,
              }}
              onPointerDown={(e) => (e.preventDefault(), press(i))}
              disabled={phase !== 'input'}
              aria-label={`${p.name} pad (key ${i + 1})`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <Feedback kind={phase === 'over' ? 'bad' : phase === 'good' ? 'ok' : 'info'}>{msg}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: EchoPads,
  scoreOrder: 'higher',
  content: {
    intro:
      'Echo Pads lights up four coloured pads in a sequence. Repeat the sequence by tapping the pads in the same order.\n\nEvery time you get it right, the same sequence plays again with one extra step on the end. One wrong tap ends the game, so it is all about how long a chain you can hold.',
    howTo: [
      'Watch the pads light up one after another.',
      'When the message says it is your turn, tap the pads in the same order (or press keys 1–4).',
      'Get the whole sequence right and it replays with one new step added.',
      'A single wrong tap ends the run and shows which pad was expected.',
    ],
    scoring: 'Your score is the length of the longest sequence you repeated correctly. Higher is better.',
    why: 'The sequence grows by only one step each round, so you can build on what you already know rather than starting fresh. It is a clear test of how many items you can keep in order, and grouping helps more than you might think.',
    tips: [
      'Group the steps into chunks of three or four, like a phone number.',
      'Name the colours or numbers under your breath as they play.',
      'Use the numbers 1 to 4 on the pads: a run like 2-2-4-1 is easier to remember than four colours.',
      'The playback speeds up slightly on longer sequences, so stay focused from the very first step.',
    ],
    controls: 'Tap or click the pads. Keyboard: 1 = Red, 2 = Blue, 3 = Green, 4 = Yellow.',
  },
});
