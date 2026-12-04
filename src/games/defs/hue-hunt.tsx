import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, Board, fmtTime } from '../kit/ui';
import { randInt, chance } from '../kit/rng';
import '../styles/brain-memory.css';

const DURATION = 60;
const PENALTY = 3;

interface Level {
  cols: number;
  odd: number;
  base: string;
  oddColor: string;
}

/** Grid grows 2x2 → 8x8 and the lightness gap shrinks from 24% to 4%. */
function makeLevel(cleared: number): Level {
  const cols = Math.min(8, 2 + Math.floor(cleared / 2));
  const diff = Math.max(4, 24 - cleared * 1.25);
  const h = randInt(0, 359);
  const s = randInt(50, 80);
  const l = randInt(38, 58);
  const oddL = chance(0.5) ? l + diff : l - diff;
  return { cols, odd: randInt(0, cols * cols - 1), base: `hsl(${h} ${s}% ${l}%)`, oddColor: `hsl(${h} ${s}% ${oddL}%)` };
}

function HueHunt({ onFinish, best }: GameProps) {
  const [cleared, setCleared] = useState(0);
  const [level, setLevel] = useState<Level>(() => makeLevel(0));
  const [left, setLeft] = useState(DURATION);
  const [bad, setBad] = useState<{ cell: number; n: number } | null>(null);
  const deadline = useRef(performance.now() + DURATION * 1000);
  const clearedRef = useRef(0);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  useEffect(() => {
    const id = window.setInterval(() => {
      const rem = Math.max(0, (deadline.current - performance.now()) / 1000);
      setLeft(rem);
      if (rem <= 0 && !done.current) {
        done.current = true;
        const c = clearedRef.current;
        finRef.current({ score: c, display: `${c} levels`, title: "Time's up", detail: `You found ${c} odd tiles in ${DURATION} seconds.` });
      }
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  const tap = (i: number) => {
    if (done.current) return;
    if (i === level.odd) {
      clearedRef.current++;
      setCleared(clearedRef.current);
      setLevel(makeLevel(clearedRef.current));
      setBad(null);
    } else {
      deadline.current -= PENALTY * 1000;
      setBad((b) => ({ cell: i, n: (b?.n ?? 0) + 1 }));
    }
  };

  const gap = level.cols >= 7 ? 3 : level.cols >= 5 ? 4 : 6;
  return (
    <Stack>
      <Hud items={[['Level', cleared + 1], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <Board cols={level.cols} gap={gap} style={{ maxWidth: 'min(420px, 56vh)', width: '100%' }}>
        {Array.from({ length: level.cols * level.cols }, (_, i) => (
          <button
            key={`${cleared}-${i}`}
            type="button"
            aria-label={`Tile ${i + 1}`}
            className={`bm-cell ${bad && bad.cell === i ? 'bad' : ''}`}
            style={{ background: i === level.odd ? level.oddColor : level.base, borderColor: 'transparent', borderRadius: level.cols >= 6 ? 6 : 10 }}
            onPointerDown={() => tap(i)}
          />
        ))}
      </Board>
      <Feedback kind={bad ? 'bad' : 'info'}>{bad ? `Not that one: −${PENALTY} seconds` : 'Tap the tile with the different shade.'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: HueHunt,
  scoreOrder: 'higher',
  content: {
    intro:
      'Hue Hunt fills a grid with tiles of one colour, except for a single tile that is a touch lighter or darker. Find it and tap it to move to the next level.\n\nThe grid starts at two by two and grows to eight by eight, while the difference between the shades gets smaller each time.',
    howTo: [
      'Scan the grid for the tile whose shade does not match the rest.',
      'Tap it to clear the level; a new grid appears immediately.',
      'A wrong tap takes 3 seconds off the clock.',
      'Clear as many levels as you can in 60 seconds.',
    ],
    scoring: 'Your score is the number of levels cleared before the timer runs out. Higher is better.',
    why: 'Spotting a small difference in shade is a test of visual discrimination and patient scanning. As the grid gets bigger you have to choose between sweeping methodically and trusting your first impression.',
    tips: [
      'Look at the whole grid at once first; the odd tile often stands out in your peripheral vision.',
      'If nothing jumps out, scan row by row rather than darting around.',
      'Turn your screen brightness up and avoid glare for the later, subtle levels.',
      'Avoid guessing: each miss costs three seconds, which is often longer than a careful search.',
    ],
    controls: 'Tap or click a tile.',
  },
});
