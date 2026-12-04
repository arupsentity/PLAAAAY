import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { randInt } from '../kit/rng';
import { scatter, countOptions, type Pt } from '../logic/dot-flash';
import '../styles/brain-memory.css';

const ROUNDS = 12;
type Phase = 'ready' | 'show' | 'ask' | 'result';

interface Round {
  count: number;
  dots: Pt[];
  options: number[];
  ms: number;
}

function makeRound(r: number): Round {
  const count = randInt(3, Math.min(15, 6 + r));
  return { count, dots: scatter(count, 0.15, 0.1), options: countOptions(count), ms: Math.round(800 - r * 35) };
}

function DotFlash({ onFinish, best }: GameProps) {
  const [r, setR] = useState(0);
  const [round, setRound] = useState<Round>(() => makeRound(0));
  const [phase, setPhase] = useState<Phase>('ready');
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  useEffect(() => {
    let id = 0;
    if (phase === 'ready') id = window.setTimeout(() => setPhase('show'), 650);
    else if (phase === 'show') id = window.setTimeout(() => setPhase('ask'), round.ms);
    else if (phase === 'result')
      id = window.setTimeout(() => {
        if (r + 1 >= ROUNDS) {
          if (done.current) return;
          done.current = true;
          const s = scoreRef.current;
          finRef.current({ score: s, display: `${s} / ${ROUNDS}`, title: s >= 10 ? 'Sharp eyes' : 'All rounds done', detail: `You named the exact count in ${s} of ${ROUNDS} flashes.` });
          return;
        }
        setR(r + 1);
        setRound(makeRound(r + 1));
        setPicked(null);
        setPhase('ready');
      }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, r, round.ms]);

  const choose = (n: number) => {
    if (phase !== 'ask') return;
    setPicked(n);
    if (n === round.count) {
      scoreRef.current++;
      setScore(scoreRef.current);
    }
    setPhase('result');
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= 4) choose(round.options[k - 1]);
  });

  const field = (
    <div className="bm-field" aria-label={phase === 'show' ? 'Dots flashing' : 'Dot field'}>
      {phase === 'show' &&
        round.dots.map((p, i) => <span key={i} className="bm-dot" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: '8%', height: '8%', background: C.violet }} />)}
      {phase === 'ready' && <div className="bm-center">+</div>}
      {phase === 'ask' && <div className="bm-center">How many dots?</div>}
      {phase === 'result' && <div className="bm-center" style={{ color: picked === round.count ? C.ok : C.bad }}>{round.count} dots</div>}
    </div>
  );

  return (
    <Stack>
      <Hud items={[['Round', `${r + 1} / ${ROUNDS}`], ['Score', score], ['Best', best ?? '—']]} />
      {field}
      <div className="g-choices" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', width: '100%', maxWidth: 420 }}>
        {round.options.map((n) => {
          const cls = phase === 'result' ? (n === round.count ? 'ok' : n === picked ? 'bad' : '') : '';
          return (
            <button key={n} type="button" className={`g-btn g-btn-choice ${cls}`} disabled={phase !== 'ask'} onClick={() => choose(n)}>
              {n}
            </button>
          );
        })}
      </div>
      <Feedback kind={phase === 'result' ? (picked === round.count ? 'ok' : 'bad') : 'info'}>
        {phase === 'result' ? (picked === round.count ? 'Exactly right' : `It was ${round.count}`) : phase === 'ask' ? 'Pick your answer' : 'Watch the box'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: DotFlash,
  scoreOrder: 'higher',
  content: {
    intro:
      'Dot Flash scatters a handful of dots in a box for well under a second, then hides them. You choose how many there were from four close options.\n\nThere are 12 rounds. The counts get larger and the flashes get shorter as you go, so later rounds push you from counting into estimating.',
    howTo: [
      'Watch the cross in the middle of the box; the dots appear right after it.',
      'Take in the dots during the brief flash.',
      'Pick the number you saw from the four buttons (or press 1–4).',
      'The correct count is shown before the next round starts.',
    ],
    scoring: 'One point for each exact answer, out of 12. Higher is better.',
    why: 'Small groups of up to about four can be recognised at a glance, but bigger groups need a quick estimate or clever grouping. Dot Flash lets you feel where your instant recognition stops and estimation begins.',
    tips: [
      'Do not try to count one by one; there is not enough time.',
      'Split the dots into small clusters of two, three or four and add the clusters.',
      'Keep your eyes on the centre cross so the whole box falls within your view.',
      'The four options are always neighbouring numbers, so a rough guess narrows it down quickly.',
    ],
    controls: 'Tap or click a number. Keyboard: 1–4 choose the options from left to right.',
  },
});
