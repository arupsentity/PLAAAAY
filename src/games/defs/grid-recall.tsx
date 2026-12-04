import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Board } from '../kit/ui';
import { sample, range } from '../kit/rng';
import '../styles/brain-memory.css';

const LIVES = 3;
type Phase = 'ready' | 'show' | 'input' | 'cleared' | 'reveal';

function levelSpec(level: number) {
  const size = level <= 2 ? 3 : level <= 5 ? 4 : level <= 9 ? 5 : 6;
  const count = Math.min(level + 2, Math.floor((size * size) / 2));
  return { size, count };
}

function makePattern(level: number) {
  const { size, count } = levelSpec(level);
  return { size, cells: new Set(sample(range(size * size), count)) };
}

function GridRecall({ onFinish, best }: GameProps) {
  const [level, setLevel] = useState(1);
  const [pattern, setPattern] = useState(() => makePattern(1));
  const [phase, setPhase] = useState<Phase>('ready');
  const [found, setFound] = useState<Set<number>>(() => new Set());
  const [wrong, setWrong] = useState<number | null>(null);
  const [lives, setLives] = useState(LIVES);
  const cleared = useRef(0);
  const livesRef = useRef(LIVES);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  useEffect(() => {
    let id = 0;
    if (phase === 'ready') id = window.setTimeout(() => setPhase('show'), 500);
    else if (phase === 'show') id = window.setTimeout(() => setPhase('input'), 1200);
    else if (phase === 'cleared' || phase === 'reveal')
      id = window.setTimeout(
        () => {
          if (livesRef.current <= 0) {
            if (done.current) return;
            done.current = true;
            const c = cleared.current;
            finRef.current({
              score: c,
              display: `Level ${c}`,
              title: 'Out of lives',
              detail: c > 0 ? `You cleared ${c} level${c === 1 ? '' : 's'}; the last one had ${levelSpec(c).count} lit cells on a ${levelSpec(c).size}×${levelSpec(c).size} grid.` : 'No levels cleared this time. Try picturing the lit cells as a shape.',
            });
            return;
          }
          const next = phase === 'cleared' ? level + 1 : level;
          setLevel(next);
          setPattern(makePattern(next));
          setFound(new Set());
          setWrong(null);
          setPhase('ready');
        },
        phase === 'cleared' ? 700 : 1500,
      );
    return () => window.clearTimeout(id);
  }, [phase, level]);

  const tap = (i: number) => {
    if (phase !== 'input' || found.has(i)) return;
    if (pattern.cells.has(i)) {
      const nf = new Set(found);
      nf.add(i);
      setFound(nf);
      if (nf.size === pattern.cells.size) {
        cleared.current = level;
        setPhase('cleared');
      }
    } else {
      livesRef.current--;
      setLives(livesRef.current);
      setWrong(i);
      setPhase('reveal');
    }
  };

  const { size } = pattern;
  return (
    <Stack>
      <Hud items={[['Level', level], ['Lives', lives], ['Cells', pattern.cells.size], ['Best', best ?? '—']]} />
      <Board cols={size} gap={size >= 6 ? 5 : 7} style={{ maxWidth: 'min(400px, 54vh)', width: '100%' }}>
        {range(size * size).map((i) => {
          const isTarget = pattern.cells.has(i);
          let cls = '';
          if (phase === 'show' && isTarget) cls = 'on';
          else if (found.has(i)) cls = 'okfill';
          else if (phase === 'reveal' && i === wrong) cls = 'bad';
          else if (phase === 'reveal' && isTarget) cls = 'hint';
          return <button key={`${level}-${i}`} type="button" className={`bm-cell ${cls}`} onPointerDown={() => tap(i)} disabled={phase !== 'input'} aria-label={`Cell ${i + 1}`} />;
        })}
      </Board>
      <Feedback kind={phase === 'reveal' ? 'bad' : phase === 'cleared' ? 'ok' : 'info'}>
        {phase === 'show'
          ? 'Remember the lit cells'
          : phase === 'input'
            ? `Tap the ${pattern.cells.size - found.size} remaining cell${pattern.cells.size - found.size === 1 ? '' : 's'}`
            : phase === 'cleared'
              ? 'Level cleared'
              : phase === 'reveal'
                ? 'Wrong cell: the outlined ones were lit'
                : 'Get ready…'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: GridRecall,
  scoreOrder: 'higher',
  content: {
    intro:
      'Grid Recall lights up a few cells of a grid for just over a second, then turns them off. Tap every cell that was lit.\n\nEach level adds a cell, and the grid itself grows from three by three up to six by six. Three wrong taps and the run is over.',
    howTo: [
      'Watch the grid: some cells light up for about 1.2 seconds.',
      'When they go dark, tap all the cells that were lit, in any order.',
      'Clear the level by finding them all; the next level has one more cell.',
      'Tapping a cell that was not lit costs a life and shows the answer. You then retry the same level with a new pattern.',
    ],
    scoring: 'Your score is the highest level you cleared. Higher is better.',
    why: 'You cannot memorise a dozen separate squares in a second, but you can remember a shape. This game rewards seeing the lit cells as one pattern, which becomes more important as the count climbs.',
    tips: [
      'Look at the whole grid, not one cell at a time.',
      'Turn the pattern into a picture: a letter, an arrow, a staircase.',
      'Tap the cells you are surest of first; the remaining gaps often jog your memory.',
      'There is no time limit for tapping, so take a moment before you commit.',
    ],
    controls: 'Tap or click the cells.',
  },
});
