import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, GBtn, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { CAP, generate, isSolved, pour, pourAmount, topRun, type Tubes } from '../logic/tube-sort';
import '../styles/casual-arcade.css';

const COLOURS = [C.coral, C.sky, C.sun, C.mint, C.violet];
const NAMES = ['red', 'blue', 'yellow', 'green', 'purple'];

function TubeSort({ onFinish, best }: GameProps) {
  const [{ start, optimal }] = useState(() => {
    const g = generate(5, 2);
    return { start: g.tubes, optimal: g.optimal };
  });
  const [history, setHistory] = useState<Tubes[]>([start]);
  const [sel, setSel] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap a tube, then tap where to pour.' });
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const tubes = history[history.length - 1];
  const moves = history.length - 1;

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const tap = (i: number) => {
    if (done.current || i >= tubes.length) return;
    if (sel === null) {
      if (!tubes[i].length) {
        setMsg({ kind: 'bad', text: 'That tube is empty — pick one with colour in it.' });
        return;
      }
      setSel(i);
      setMsg({ kind: 'info', text: 'Now tap the tube to pour into.' });
      return;
    }
    if (sel === i) {
      setSel(null);
      setMsg({ kind: 'info', text: 'Selection cleared.' });
      return;
    }
    const n = pourAmount(tubes, sel, i);
    if (!n) {
      setShake(i);
      later(() => setShake(null), 320);
      setMsg({ kind: 'bad', text: tubes[i].length >= CAP ? 'That tube is full.' : 'You can only pour onto the same colour or into an empty tube.' });
      if (tubes[i].length) setSel(i);
      else setSel(null);
      return;
    }
    const next = pour(tubes, sel, i);
    const newHistory = [...history, next];
    setHistory(newHistory);
    setSel(null);
    setMsg({ kind: 'ok', text: `Poured ${n} layer${n > 1 ? 's' : ''}.` });
    if (isSolved(next)) {
      done.current = true;
      const m = newHistory.length - 1;
      setMsg({ kind: 'ok', text: 'Sorted!' });
      later(
        () =>
          onFinish({
            score: m,
            display: `${m} moves`,
            title: 'All sorted!',
            detail: m <= optimal ? `A perfect solve — ${optimal} pours is the minimum for this puzzle.` : `This puzzle could be solved in ${optimal} pours; you used ${m}.`,
          }),
        900,
      );
    }
  };

  const undo = () => {
    if (done.current || history.length < 2) return;
    setHistory(history.slice(0, -1));
    setSel(null);
    setMsg({ kind: 'info', text: 'Last pour undone.' });
  };

  useKeyDown((e) => {
    const k = parseInt(e.key, 10);
    if (k >= 1 && k <= tubes.length) tap(k - 1);
    else if (e.key === 'u' || e.key === 'U' || e.key === 'Backspace') undo();
    else if (e.key === 'Escape') setSel(null);
  });

  return (
    <Stack gap={12}>
      <Hud items={[['Moves', moves], ['Best', best !== null ? `${best}` : '—']]} />
      <div className="ca-tubes" style={{ paddingTop: 14 }}>
        {tubes.map((t, i) => {
          const complete = t.length === CAP && topRun(t) === CAP;
          return (
            <button
              key={i}
              type="button"
              className={`ca-tube ${sel === i ? 'ca-sel' : ''} ${shake === i ? 'ca-bad' : ''} ${complete ? 'ca-done' : ''}`}
              onClick={() => tap(i)}
              aria-label={`Tube ${i + 1}: ${t.length ? t.map((c) => NAMES[c]).join(', ') : 'empty'} (bottom to top)`}
            >
              {t.map((c, j) => (
                <div key={j} className="ca-layer" style={{ background: COLOURS[c] }} />
              ))}
            </button>
          );
        })}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
      <GBtn variant="ghost" onClick={undo} disabled={history.length < 2}>
        Undo
      </GBtn>
    </Stack>
  );
}

export default defineGame({
  Component: TubeSort,
  scoreOrder: 'lower',
  content: {
    intro:
      'Tube Sort is a pouring puzzle. Five colours are jumbled across five tubes, and two empty tubes give you room to manoeuvre. Pour colours between tubes until every tube holds a single colour.\n\nEvery puzzle is checked by a solver before you see it, so there is always a way through.',
    howTo: [
      'Tap a tube to pick it up, then tap another tube to pour into it.',
      'You can pour onto a matching top colour or into an empty tube, as long as there is space (each tube holds four layers).',
      'All touching layers of the top colour pour together, as many as fit.',
      'Use Undo to step back if you paint yourself into a corner.',
      'Finish when every tube is either empty or full of one colour.',
    ],
    scoring: 'Your score is the number of pours in your final solution (undone pours do not count). Lower is better, and the result shows the minimum possible for that puzzle.',
    why: 'The empty tubes are a scarce resource: fill both carelessly and you are stuck. Good solves come from planning a few pours ahead and freeing a tube before you need it.',
    tips: [
      'Try to keep at least one tube empty for as long as possible.',
      'Build on tubes whose bottom layers already match — they will never need moving again.',
      'Before pouring, check the destination has room for the whole run, or you will split a colour.',
      'Number keys 1–7 select tubes, which makes fast solves easier on a keyboard.',
    ],
    controls: 'Tap or click tubes. Keyboard: 1–7 pick tubes, U or Backspace to undo, Esc to cancel.',
  },
});
