import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Board } from '../kit/ui';
import { makeChangeRound, type ChangeRound } from '../logic/spot-the-change';
import { shapeIcon, SYMBOL_COLORS } from '../logic/pair-flip';
import '../styles/brain-memory.css';

const LIVES = 3;
type Phase = 'show' | 'blank' | 'answer' | 'result';

function SpotTheChange({ onFinish, best }: GameProps) {
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState<ChangeRound>(() => makeChangeRound(1));
  const [phase, setPhase] = useState<Phase>('show');
  const [tapped, setTapped] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const scoreRef = useRef(0);
  const livesRef = useRef(LIVES);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  useEffect(() => {
    let id = 0;
    if (phase === 'show') id = window.setTimeout(() => setPhase('blank'), 2000);
    else if (phase === 'blank') id = window.setTimeout(() => setPhase('answer'), 500);
    else if (phase === 'result')
      id = window.setTimeout(() => {
        if (livesRef.current <= 0) {
          if (done.current) return;
          done.current = true;
          const s = scoreRef.current;
          finRef.current({ score: s, display: `${s} spotted`, title: 'Out of lives', detail: `You spotted ${s} change${s === 1 ? '' : 's'} before running out of lives.` });
          return;
        }
        const nl = level + (tapped === round.changed ? 1 : 0);
        setLevel(nl);
        setRound(makeChangeRound(nl));
        setTapped(null);
        setPhase('show');
      }, 1300);
    return () => window.clearTimeout(id);
  }, [phase, level, tapped, round.changed]);

  const tap = (i: number) => {
    if (phase !== 'answer') return;
    setTapped(i);
    if (i === round.changed) {
      scoreRef.current++;
      setScore(scoreRef.current);
    } else {
      livesRef.current--;
      setLives(livesRef.current);
    }
    setPhase('result');
  };

  const items = phase === 'show' ? round.before : phase === 'blank' ? null : round.after;
  const ok = tapped === round.changed;
  return (
    <Stack>
      <Hud items={[['Score', score], ['Lives', lives], ['Shapes', round.before.filter(Boolean).length], ['Best', best ?? '—']]} />
      <Board cols={round.cols} gap={6} style={{ maxWidth: 'min(400px, 54vh)', width: '100%' }}>
        {Array.from({ length: round.cols * round.cols }, (_, i) => {
          const it = items ? items[i] : null;
          let cls = '';
          if (phase === 'result') {
            if (i === round.changed) cls = ok ? 'ok' : 'hint';
            else if (i === tapped) cls = 'bad';
          }
          return (
            <button key={`${level}-${i}`} type="button" className={`bm-cell ${phase === 'blank' ? 'blank' : ''} ${cls}`} onPointerDown={() => tap(i)} disabled={phase !== 'answer'} aria-label={`Cell ${i + 1}`}>
              {it ? shapeIcon(it.shape, SYMBOL_COLORS[it.color]) : null}
            </button>
          );
        })}
      </Board>
      <Feedback kind={phase === 'result' ? (ok ? 'ok' : 'bad') : 'info'}>
        {phase === 'show'
          ? 'Memorise the grid…'
          : phase === 'blank'
            ? '…'
            : phase === 'answer'
              ? 'Which cell changed? Tap it.'
              : ok
                ? `Spotted: the ${round.kind} changed`
                : `It was the outlined cell (its ${round.kind} changed)`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: SpotTheChange,
  scoreOrder: 'higher',
  content: {
    intro:
      'Spot the Change shows a grid of coloured shapes for two seconds, blanks it for half a second, and then brings it back with exactly one shape altered. Either its shape or its colour has changed, and you have to tap it.\n\nEach success adds another shape, and the grid itself grows as the count rises.',
    howTo: [
      'Look over the grid while it is visible for two seconds.',
      'After the brief blank, the grid returns with one cell different.',
      'Tap the cell you think changed.',
      'A wrong tap costs one of your three lives, and the changed cell is outlined so you can see what you missed.',
    ],
    scoring: 'You score one point for every change you spot. The game ends when all three lives are gone. Higher is better.',
    why: 'Without the blank, a change would catch your eye by its movement. The short gap removes that cue, so you can only find the change by comparing against what you remember, which is harder than most people expect.',
    tips: [
      'Do not try to memorise every shape in detail; get a quick overall impression of the layout and colours.',
      'Group neighbouring shapes into little patterns, such as "two red triangles in the corner".',
      'When the grid returns, look for the area that feels wrong rather than checking cell by cell.',
      'Colour changes are often easier to notice than shape changes, so scan for colours first.',
    ],
    controls: 'Tap or click a cell.',
  },
});
