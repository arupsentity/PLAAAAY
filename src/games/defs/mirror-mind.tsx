import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, GBtn, C, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makeMirrorTrial, MAX_SPAN, type Cell, type MirrorTrial } from '../logic/mirror-mind';
import '../styles/brain-memory.css';

const DURATION = 60;

function Shape({ cells, color, label }: { cells: Cell[]; color: string; label: string }) {
  const w = Math.max(...cells.map((c) => c[0])) + 1;
  const h = Math.max(...cells.map((c) => c[1])) + 1;
  const ox = Math.floor((MAX_SPAN - w) / 2);
  const oy = Math.floor((MAX_SPAN - h) / 2);
  return (
    <div className="bm-mini">
      <svg viewBox={`-0.2 -0.2 ${MAX_SPAN + 0.4} ${MAX_SPAN + 0.4}`} role="img" aria-label={label}>
        {Array.from({ length: MAX_SPAN * MAX_SPAN }, (_, i) => (
          <rect key={`g${i}`} x={(i % MAX_SPAN) + 0.06} y={Math.floor(i / MAX_SPAN) + 0.06} width={0.88} height={0.88} rx={0.12} fill="#F4EFE7" />
        ))}
        {cells.map(([x, y], i) => (
          <rect key={i} x={x + ox + 0.04} y={y + oy + 0.04} width={0.92} height={0.92} rx={0.14} fill={color} />
        ))}
      </svg>
    </div>
  );
}

function MirrorMind({ onFinish, best }: GameProps) {
  const [trial, setTrial] = useState<MirrorTrial>(() => makeMirrorTrial());
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; was: 'same' | 'mirror'; n: number } | null>(null);
  const stats = useRef({ right: 0, wrong: 0 });
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const { right: r, wrong: w } = stats.current;
    onFinish({ score: r, display: `${r} correct`, title: "Time's up", detail: `${r} right and ${w} wrong. Accuracy ${r + w ? Math.round((100 * r) / (r + w)) : 0}%.` });
  });

  const answer = (a: 'same' | 'mirror') => {
    if (done.current) return;
    const ok = a === trial.answer;
    if (ok) {
      stats.current.right++;
      setRight((v) => v + 1);
    } else {
      stats.current.wrong++;
      setWrong((v) => v + 1);
    }
    setFb((f) => ({ ok, was: trial.answer, n: (f?.n ?? 0) + 1 }));
    setTrial(makeMirrorTrial());
  };

  useKeyDown((e) => {
    const k = e.key.toLowerCase();
    if (k === 's' || e.key === 'ArrowLeft') {
      e.preventDefault();
      answer('same');
    } else if (k === 'm' || e.key === 'ArrowRight') {
      e.preventDefault();
      answer('mirror');
    }
  });

  return (
    <Stack>
      <Hud items={[['Correct', right], ['Wrong', wrong], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <div className="bm-pair">
        <Shape cells={trial.a} color={C.violet} label="First shape" />
        <Shape cells={trial.b} color={C.sky} label="Second shape" />
      </div>
      <Feedback kind={fb ? (fb.ok ? 'ok' : 'bad') : 'info'}>
        {fb ? (fb.ok ? 'Correct' : `Wrong: that pair was ${fb.was === 'same' ? 'a rotation' : 'a mirror image'}`) : 'Is the right shape a rotation of the left one, or its mirror image?'}
      </Feedback>
      <div className="g-row" style={{ width: '100%', maxWidth: 440, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <GBtn variant="choice" onClick={() => answer('same')}>
          Same
        </GBtn>
        <GBtn variant="choice" onClick={() => answer('mirror')}>
          Mirror
        </GBtn>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: MirrorMind,
  scoreOrder: 'higher',
  content: {
    intro:
      'Mirror Mind shows two block shapes side by side. The right-hand shape is always the left-hand one turned to a new angle, but sometimes it has also been flipped over like a reflection.\n\nDecide whether the pair is the same shape rotated, or a mirror image, and answer as many as you can in a minute.',
    howTo: [
      'Study the left shape, then the right one.',
      'Picture turning the left shape in the flat plane of the screen (no flipping allowed).',
      'If it can line up exactly with the right shape, tap Same. If it only matches after flipping, tap Mirror.',
      'A new pair appears after every answer until the 60 seconds are up.',
    ],
    scoring: 'You score one point per correct answer. Wrong answers do not cost points but are shown in your summary. Higher is better.',
    why: 'Every shape used is deliberately lopsided, so a flipped copy can never be turned into the original. That forces you to rotate the shape in your mind rather than match it by its outline, which is a satisfying spatial puzzle.',
    tips: [
      'Pick one distinctive feature, such as a lone sticking-out block, and track where it ends up.',
      'Check which side of the long arm that feature sits on: rotation keeps it on the same side, a mirror swaps it.',
      'Do not rush the first few; once you have a method you will speed up naturally.',
      'Keyboard players can use S and M, or the left and right arrow keys.',
    ],
    controls: 'Tap Same or Mirror. Keyboard: S or Left arrow for Same, M or Right arrow for Mirror.',
  },
});
