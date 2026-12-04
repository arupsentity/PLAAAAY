import { useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Board, C, Feedback, Hud, Prompt, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useTimeout } from '../kit/hooks';
import { makePairBoard } from '../logic/sum-pairs';
import '../styles/number-word.css';

const DURATION = 90;

interface BoardState {
  level: number;
  target: number;
  cells: (number | null)[];
}

const newBoard = (level: number): BoardState => {
  const b = makePairBoard(level);
  return { level, target: b.target, cells: b.cells };
};

function SumPairs({ onFinish, best }: GameProps) {
  const [board, setBoard] = useState<BoardState>(() => newBoard(0));
  const [sel, setSel] = useState<number | null>(null);
  const [wrong, setWrong] = useState<[number, number] | null>(null);
  const [pairs, setPairs] = useState(0);
  const [misses, setMisses] = useState(0);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap two numbers that add up to the target.' });
  const done = useRef(false);

  const finish = (r: GameResult) => {
    if (done.current) return;
    done.current = true;
    onFinish(r);
  };

  const left = useCountdown(DURATION, () =>
    finish({
      score: pairs,
      display: `${pairs} pair${pairs === 1 ? '' : 's'}`,
      title: "Time's up",
      detail: `You reached board ${board.level + 1} and made ${misses} wrong pairing${misses === 1 ? '' : 's'}.`,
    }),
  );
  const over = left <= 0;

  useTimeout(() => setWrong(null), wrong ? 450 : null, [wrong]);

  const tap = (i: number) => {
    if (over) return;
    const v = board.cells[i];
    if (v === null) return;
    if (sel === null) {
      setSel(i);
      return;
    }
    if (sel === i) {
      setSel(null);
      return;
    }
    const a = board.cells[sel] as number;
    if (a + v === board.target) {
      const cells = board.cells.slice();
      cells[sel] = null;
      cells[i] = null;
      setPairs((p) => p + 1);
      if (cells.every((c) => c === null)) {
        setBoard(newBoard(board.level + 1));
        setMsg({ kind: 'ok', text: `Board cleared! On to board ${board.level + 2}.` });
      } else {
        setBoard({ ...board, cells });
        setMsg({ kind: 'ok', text: `${a} + ${v} = ${board.target}` });
      }
    } else {
      setMisses((m) => m + 1);
      setWrong([sel, i]);
      setMsg({ kind: 'bad', text: `${a} + ${v} = ${a + v}, not ${board.target}` });
    }
    setSel(null);
  };

  const cols = board.cells.length > 16 ? 5 : 4;
  return (
    <Stack gap={10}>
      <Hud items={[['Pairs', pairs], ['Board', board.level + 1], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <Prompt size="lg">
        Target: <span style={{ color: C.coral }}>{board.target}</span>
      </Prompt>
      <Board cols={cols} maxWidth={cols === 5 ? 400 : 340} gap={8}>
        {board.cells.map((v, i) => {
          const cls = v === null ? 'nw-gone' : wrong && (wrong[0] === i || wrong[1] === i) ? 'bad' : sel === i ? 'on' : '';
          return (
            <button
              key={`${board.level}-${i}`}
              type="button"
              className={`g-cell nw-num ${cls}`}
              onPointerDown={() => tap(i)}
              disabled={over || v === null}
              aria-label={v === null ? 'Cleared' : String(v)}
            >
              {v ?? ''}
            </button>
          );
        })}
      </Board>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: SumPairs,
  scoreOrder: 'higher',
  content: {
    intro:
      'Sum Pairs gives you a grid of numbers and a target. Find two numbers that add up to the target, tap them both, and they disappear.\n\nEvery board is built entirely from matching pairs, so it can always be cleared completely. Clear one and a bigger board with a harder target takes its place, all within 90 seconds.',
    howTo: [
      'Look at the target shown above the grid.',
      'Tap a number to select it, then tap a second number that makes the target with it.',
      'A correct pair vanishes; a wrong pair flashes red and nothing is removed.',
      'Tap a selected number again to deselect it.',
      'Clear the whole board to move on to the next, larger one.',
    ],
    scoring: 'You score one point for every correct pair removed before the 90 seconds run out. Wrong pairings do not cost points. Higher is better.',
    why: 'Instead of adding numbers you are looking for complements: for every number, what does it need? That reverse view of addition is the same skill used when giving change or splitting a bill.',
    tips: [
      'Pick one number, work out what it needs (target minus the number), then scan for exactly that value.',
      'Start with the largest numbers on the board; their partners are small and easy to spot.',
      'If the target is even, two copies of half the target make a pair.',
      'Any pair you make keeps the rest of the board solvable, so never worry about choosing the wrong copy.',
    ],
    controls: 'Tap or click the numbers.',
  },
});
