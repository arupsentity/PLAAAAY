import { useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { C, Feedback, GBtn, Hud, Prompt, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown, useTimeout } from '../kit/hooks';
import { OPS, applyOp, makeTargetPuzzle, type Op, type TargetPuzzle } from '../logic/make-target';
import '../styles/number-word.css';

const DURATION = 180;

interface Tile {
  id: number;
  value: number;
}

const startTiles = (p: TargetPuzzle): Tile[] => p.numbers.map((value, id) => ({ id, value }));

function MakeTarget({ onFinish, best }: GameProps) {
  const [puzzle, setPuzzle] = useState<TargetPuzzle>(() => makeTargetPuzzle(0));
  const [tiles, setTiles] = useState<Tile[]>(() => startTiles(puzzle));
  const [history, setHistory] = useState<Tile[][]>([]);
  const [selA, setSelA] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [solved, setSolved] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const [won, setWon] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap a number, an operator, then another number.' });
  const nextId = useRef(100);
  const done = useRef(false);

  const finish = (r: GameResult) => {
    if (done.current) return;
    done.current = true;
    onFinish(r);
  };

  const left = useCountdown(DURATION, () =>
    finish({
      score: solved,
      display: `${solved} solved`,
      title: "Time's up",
      detail: `You hit ${solved} target${solved === 1 ? '' : 's'} in three minutes and skipped ${skipped}.`,
    }),
  );
  const over = left <= 0;
  const locked = over || won;

  const load = (p: TargetPuzzle) => {
    setPuzzle(p);
    setTiles(startTiles(p));
    setHistory([]);
    setSelA(null);
    setOp(null);
    setWon(false);
  };

  useTimeout(() => load(makeTargetPuzzle(Math.floor(solved / 2))), won ? 1100 : null, [won]);

  const tapTile = (id: number) => {
    if (locked) return;
    if (selA === null || (op === null && selA !== id)) {
      setSelA(id);
      return;
    }
    if (selA === id) {
      setSelA(null);
      setOp(null);
      return;
    }
    if (op === null) return;
    const a = tiles.find((t) => t.id === selA);
    const b = tiles.find((t) => t.id === id);
    if (!a || !b) return;
    const r = applyOp(a.value, op, b.value);
    if (r === null) {
      setMsg({
        kind: 'bad',
        text: op === '÷' ? `${a.value} ÷ ${b.value} does not divide exactly.` : `${a.value} − ${b.value} must stay above zero.`,
      });
      setOp(null);
      return;
    }
    const tile: Tile = { id: nextId.current++, value: r };
    const nextTiles = tiles.filter((t) => t.id !== a.id).map((t) => (t.id === b.id ? tile : t));
    setHistory((h) => [...h, tiles]);
    setTiles(nextTiles);
    setSelA(null);
    setOp(null);
    if (r === puzzle.target) {
      setSolved((s) => s + 1);
      setWon(true);
      setMsg({ kind: 'ok', text: `${a.value} ${op} ${b.value} = ${r}. Target reached!` });
    } else if (nextTiles.length === 1) {
      setMsg({ kind: 'bad', text: `${a.value} ${op} ${b.value} = ${r}. Not the target — undo or reset.` });
    } else {
      setMsg({ kind: 'info', text: `${a.value} ${op} ${b.value} = ${r}` });
    }
  };

  const tapOp = (o: Op) => {
    if (locked) return;
    if (selA === null) {
      setMsg({ kind: 'info', text: 'Pick a number first.' });
      return;
    }
    setOp((cur) => (cur === o ? null : o));
  };

  const undo = () => {
    if (locked || !history.length) return;
    setTiles(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setSelA(null);
    setOp(null);
    setMsg({ kind: 'info', text: 'Step undone.' });
  };
  const reset = () => {
    if (locked) return;
    setTiles(startTiles(puzzle));
    setHistory([]);
    setSelA(null);
    setOp(null);
    setMsg({ kind: 'info', text: 'Back to the start.' });
  };
  const skip = () => {
    if (locked) return;
    setSkipped((s) => s + 1);
    setMsg({ kind: 'info', text: `One way: ${puzzle.solution.join(', ')}` });
    load(makeTargetPuzzle(Math.floor(solved / 2)));
  };

  useKeyDown((e) => {
    const k = e.key;
    const n = Number(k);
    if (n >= 1 && n <= tiles.length) tapTile(tiles[n - 1].id);
    else if (k === '+') tapOp('+');
    else if (k === '-') tapOp('−');
    else if (k === '*' || k === 'x') tapOp('×');
    else if (k === '/') {
      e.preventDefault();
      tapOp('÷');
    } else if (k === 'Backspace' || k === 'u') {
      e.preventDefault();
      undo();
    } else if (k === 'Escape') reset();
  }, !over);

  return (
    <Stack gap={12}>
      <Hud items={[['Solved', solved], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <Prompt size="xl">
        <span className="g-muted" style={{ fontSize: 16, display: 'block' }}>
          Make
        </span>
        <span style={{ color: won ? C.ok : C.ink }}>{puzzle.target}</span>
      </Prompt>
      <div className="nw-pool">
        {tiles.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`g-btn g-btn-choice ${selA === t.id ? 'nw-sel' : ''} ${won && t.value === puzzle.target ? 'ok' : ''}`}
            onClick={() => tapTile(t.id)}
            disabled={locked}
          >
            {t.value}
          </button>
        ))}
      </div>
      <div className="nw-ops">
        {OPS.map((o) => (
          <button key={o} type="button" className={`g-btn g-btn-choice ${op === o ? 'nw-op-on' : ''}`} onClick={() => tapOp(o)} disabled={locked} aria-label={`Operator ${o}`}>
            {o}
          </button>
        ))}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
      <div className="g-row">
        <GBtn variant="ghost" onClick={undo} disabled={locked || !history.length}>
          Undo
        </GBtn>
        <GBtn variant="ghost" onClick={reset} disabled={locked || !history.length}>
          Reset
        </GBtn>
        <GBtn variant="ghost" onClick={skip} disabled={locked}>
          Skip
        </GBtn>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: MakeTarget,
  scoreOrder: 'higher',
  content: {
    intro:
      'Make the Target gives you four numbers and a target. Combine the numbers two at a time with addition, subtraction, multiplication or division until one of your results equals the target.\n\nEvery puzzle is created by actually combining its four numbers, so at least one solution always exists. Solve as many as you can in three minutes.',
    howTo: [
      'Tap a number, then an operator, then a second number. The two are replaced by the result.',
      'Keep combining until one of the numbers on screen equals the target.',
      'Subtraction must give a result above zero, and division must come out exactly.',
      'Use Undo to step back, Reset to start the puzzle again, or Skip to see one solution and get a new puzzle.',
      'Solve as many puzzles as you can before the three minutes are up.',
    ],
    scoring: 'You score one point for each target reached within three minutes. Skipping costs nothing except the time already spent. Higher is better.',
    why: 'This is arithmetic run backwards: instead of being told what to calculate, you have to plan which calculation will land on a given number. It rewards working from the target down, such as spotting that 36 is 4 × 9 before you start combining.',
    tips: [
      'Look at the target first and think of its factors, then see whether you can build them from the numbers.',
      'Big targets usually need a multiplication; small ones often come from a subtraction or division at the end.',
      'You do not have to use every number, so leftovers are fine.',
      'Undo is free; try a line of attack and step back quickly if it goes nowhere.',
    ],
    controls: 'Tap or click numbers and operators. Keyboard: 1–4 select numbers by position, + − * / choose the operator, Backspace undoes, Escape resets.',
  },
});
