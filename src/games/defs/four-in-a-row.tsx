import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { COLS, ROWS, chooseMove, dropRow, isFull, play, winLine } from '../logic/four-in-a-row';
import '../styles/puzzle-logic.css';

const YOU = 1;
const CPU = 2;
const DISC = { [YOU]: C.coral, [CPU]: C.sun } as Record<number, string>;

function FourInARow({ onFinish, best }: GameProps) {
  const [board, setBoard] = useState<number[]>(() => Array(COLS * ROWS).fill(0));
  const [turn, setTurn] = useState(YOU);
  const [line, setLine] = useState<number[] | null>(null);
  const [over, setOver] = useState<'win' | 'loss' | 'draw' | null>(null);
  const [last, setLast] = useState(-1);
  const [hover, setHover] = useState(-1);
  const [moves, setMoves] = useState(0);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    timer.current = window.setTimeout(() => onFinish(r), 1600);
  };

  const place = (col: number, who: number) => {
    const p = play(board, col, who);
    if (!p) return false;
    const idx = p.row * COLS + col;
    const m = moves + 1;
    setBoard(p.board);
    setLast(idx);
    setMoves(m);
    const wl = winLine(p.board, who);
    if (wl) {
      setLine(wl);
      const res = who === YOU ? 'win' : 'loss';
      setOver(res);
      end(
        res === 'win'
          ? { score: 3, display: 'Win (3 points)', title: 'You win!', detail: `You connected four in ${Math.ceil(m / 2)} of your moves.` }
          : { score: 0, display: 'Loss (0 points)', title: 'Computer wins', detail: `The computer connected four after ${Math.ceil(m / 2)} moves each. Watch for diagonal threats.` },
      );
    } else if (isFull(p.board)) {
      setOver('draw');
      end({ score: 1, display: 'Draw (1 point)', title: 'Draw', detail: 'The board filled up with no line of four. A hard-earned point.' });
    } else setTurn(3 - who);
    return true;
  };

  useEffect(() => {
    if (turn !== CPU || over) return;
    const id = window.setTimeout(() => place(chooseMove(board, CPU, 5), CPU), 450);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, over, board]);

  const tapCol = (c: number) => {
    if (turn !== YOU || over) return;
    place(c, YOU);
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= COLS) tapCol(k - 1);
  });

  return (
    <Stack gap={12}>
      <Hud items={[['You', <Dot key="y" c={DISC[YOU]} />], ['Computer', <Dot key="c" c={DISC[CPU]} />], ['Moves', moves], ['Best', best ?? '—']]} />
      <div style={{ width: '100%', maxWidth: 440, margin: '0 auto', background: C.violet, borderRadius: 16, padding: 6, touchAction: 'manipulation' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }} onPointerLeave={() => setHover(-1)}>
          {Array.from({ length: COLS }, (_, c) => {
            const can = !over && turn === YOU && dropRow(board, c) >= 0;
            return (
              <button
                key={c}
                type="button"
                onClick={() => tapCol(c)}
                onPointerEnter={() => setHover(c)}
                disabled={!can}
                aria-label={`Drop in column ${c + 1}`}
                style={{ border: 0, padding: 0, background: hover === c && can ? 'rgba(255,255,255,0.14)' : 'transparent', borderRadius: 10, cursor: can ? 'pointer' : 'default', display: 'flex', flexDirection: 'column' }}
              >
                {Array.from({ length: ROWS }, (_, r) => {
                  const i = r * COLS + c;
                  const v = board[i];
                  const win = line?.includes(i);
                  return (
                    <div key={r} style={{ width: '100%', aspectRatio: '1 / 1', padding: '9%' }}>
                      <div
                        className={i === last ? 'pl-pop' : ''}
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '50%',
                          background: v ? DISC[v] : '#FFF8EE',
                          boxShadow: win ? `0 0 0 3px #fff, 0 0 0 6px ${C.ink}` : v ? 'inset 0 -4px 0 rgba(0,0,0,0.18)' : 'inset 0 3px 5px rgba(0,0,0,0.25)',
                        }}
                      />
                    </div>
                  );
                })}
              </button>
            );
          })}
        </div>
      </div>
      <Feedback kind={over === 'win' ? 'ok' : over === 'loss' ? 'bad' : 'info'}>
        {over === 'win' ? 'Four in a row — you win!' : over === 'loss' ? 'The computer made four in a row.' : over === 'draw' ? 'Board full — draw.' : turn === YOU ? 'Your turn: tap a column.' : 'Computer is thinking…'}
      </Feedback>
    </Stack>
  );
}

function Dot({ c }: { c: string }) {
  return <span style={{ display: 'inline-block', width: 16, height: 16, borderRadius: 8, background: c, verticalAlign: 'middle' }} />;
}

export default defineGame({
  Component: FourInARow,
  scoreOrder: 'higher',
  content: {
    intro:
      'Four in a Row is the drop-disc strategy game on a board seven columns wide and six rows high. You and the computer take turns dropping discs into a column, and each disc falls to the lowest free space.\n\nThe first to line up four of their own discs — across, up and down, or diagonally — wins. The computer looks several moves ahead, always takes a winning move and always blocks an obvious one.',
    howTo: [
      'You play the red-orange discs and move first.',
      'Tap anywhere in a column (or press 1–7) to drop a disc into it.',
      'Make a line of four in any direction to win.',
      'If the board fills with no line of four, the game is a draw.',
    ],
    scoring: 'A win scores 3, a draw 1 and a loss 0. Higher is better.',
    why: 'Because discs stack from the bottom, a threat is only dangerous when the square beneath it is filled, which makes timing as important as position. Beating a computer that never misses a one-move threat means building two threats at once.',
    tips: [
      'The centre column takes part in more possible lines than any other — claim it early.',
      'Count which squares would complete a line for either player, and avoid filling the square directly beneath your opponent’s threat.',
      'Set up two threats that need answering at the same time; the computer can only block one.',
      'Diagonals are easy to overlook — check both directions after every computer move.',
    ],
    controls: 'Tap or click a column. Keyboard: 1–7.',
  },
});
