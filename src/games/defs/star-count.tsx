import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Choices, Prompt, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { makeRound, ROUNDS, type StarRound } from '../logic/star-count';
import { SHAPES } from '../logic/same-or-different';
import '../styles/reaction-quick.css';

const PALETTE = [C.coral, C.sky, C.mint, C.violet, C.orange, C.pink, C.teal, C.sun];

type Phase = 'ready' | 'show' | 'ask' | 'fb';

function StarCount({ onFinish, best }: GameProps) {
  const [round, setRound] = useState(0);
  const [data, setData] = useState<StarRound>(() => makeRound(0, PALETTE.length));
  const [phase, setPhase] = useState<Phase>('ready');
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const timer = useRef<number>();
  const scoreRef = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    setPhase('ready');
    setPicked(null);
    timer.current = window.setTimeout(() => {
      setPhase('show');
      timer.current = window.setTimeout(() => setPhase('ask'), data.showMs);
    }, 700);
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const choose = (n: number) => {
    if (phase !== 'ask' || done.current) return;
    setPicked(n);
    setPhase('fb');
    if (n === data.stars) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }
    timer.current = window.setTimeout(() => {
      if (round + 1 >= ROUNDS) {
        if (done.current) return;
        done.current = true;
        const s = scoreRef.current;
        onFinish({ score: s, display: `${s} / ${ROUNDS}`, title: 'All rounds done', detail: `You counted the stars correctly in ${s} of ${ROUNDS} grids.` });
        return;
      }
      setData(makeRound(round + 1, PALETTE.length));
      setRound((r) => r + 1);
    }, 1500);
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= 4) choose(data.options[k - 1]);
  });

  const gridVisible = phase === 'show' || phase === 'fb';

  return (
    <Stack>
      <Hud
        items={[
          ['Round', `${round + 1} / ${ROUNDS}`],
          ['Correct', score],
          ['Best', best ?? '—'],
        ]}
      />
      <div className="rq-grid" style={{ gridTemplateColumns: `repeat(${data.cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${data.cols}, minmax(0, 1fr))` }}>
        {gridVisible ? (
          data.cells.map((s, i) => {
            const sh = s ? SHAPES[s] : null;
            const dim = phase === 'fb' && s !== 'star';
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.18 : 1 }}>
                {sh && (
                  <svg viewBox="0 0 100 100" style={{ width: '82%', height: '82%' }} aria-hidden="true">
                    <path d={sh.d} fill={PALETTE[data.colours[i]]} fillRule={sh.evenOdd ? 'evenodd' : 'nonzero'} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            );
          })
        ) : (
          <div style={{ gridColumn: '1 / -1', gridRow: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Prompt size="lg">{phase === 'ready' ? 'Get ready…' : 'How many stars?'}</Prompt>
          </div>
        )}
      </div>
      <Choices
        options={data.options}
        cols={4}
        disabled={phase !== 'ask'}
        render={(o) => <span style={{ fontSize: 22 }}>{o}</span>}
        onPick={(o) => choose(o)}
        stateOf={(o) => (phase === 'fb' ? (o === data.stars ? 'ok' : o === picked ? 'bad' : undefined) : undefined)}
      />
      <Feedback kind={phase === 'fb' ? (picked === data.stars ? 'ok' : 'bad') : 'info'}>
        {phase === 'fb' ? (picked === data.stars ? `Correct: ${data.stars} stars.` : `There were ${data.stars} stars.`) : phase === 'show' ? 'Count the five-pointed stars!' : phase === 'ask' ? 'Pick the number of stars you saw.' : ' '}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: StarCount,
  scoreOrder: 'higher',
  content: {
    intro:
      'Star Count flashes up a grid of coloured shapes for about two seconds. Hidden among circles, squares, crosses and pentagons are a handful of five-pointed stars — your job is to say how many there were.\n\nThere are ten rounds. The grid grows from 3×3 to 5×5 and the number of stars rises as you go.',
    howTo: [
      'Wait for the grid to appear after the short “Get ready” pause.',
      'Count the five-pointed stars before the grid disappears (about two seconds).',
      'Pick your answer from the four numbers (or press 1–4).',
      'The grid reappears with the stars highlighted so you can check, then the next round starts.',
    ],
    scoring: 'You score 1 point for each round answered correctly, out of 10. Higher is better.',
    why: 'Small numbers can be seen at a glance, but larger counts need quick grouping and scanning against the clock. Look-alike shapes such as pentagons and crosses make careless counting expensive.',
    tips: [
      'Ignore colour completely — stars come in every colour, and so do the other shapes.',
      'Count in small groups (pairs or threes) rather than one by one.',
      'Scan row by row in a single sweep; jumping around the grid makes you double-count.',
      'Pentagons have five corners too — look for the sharp inner points that only a star has.',
    ],
    controls: 'Tap or click a number. Keyboard: 1–4 for the four answers, left to right.',
  },
});
