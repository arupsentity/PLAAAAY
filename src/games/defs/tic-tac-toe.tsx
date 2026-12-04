import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { bestMove, randomMove, winner, type Cell, type Mark } from '../logic/tic-tac-toe';
import '../styles/puzzle-logic.css';

const GAMES = 5;
/** Chance the computer plays a random move instead of a perfect one, per game. */
const SLIP = [0.6, 0.45, 0.3, 0.15, 0.05];
const YOU: Mark = 'X';
const CPU: Mark = 'O';

function MarkIcon({ m }: { m: Mark }) {
  return (
    <svg viewBox="0 0 100 100" width="62%" height="62%" aria-hidden="true">
      {m === 'X' ? (
        <path d="M22 22 L78 78 M78 22 L22 78" stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
      ) : (
        <circle cx={50} cy={50} r={30} fill="none" stroke={C.sky} strokeWidth={13} />
      )}
    </svg>
  );
}

function TicTacToe({ onFinish, best }: GameProps) {
  const [game, setGame] = useState(0);
  const [board, setBoard] = useState<Cell[]>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>(YOU);
  const [record, setRecord] = useState({ w: 0, d: 0, l: 0 });
  const [result, setResult] = useState<{ who: Mark | 'draw'; line: number[] } | null>(null);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const after = (b: Cell[], next: Mark) => {
    const w = winner(b);
    if (!w) {
      setTurn(next);
      return;
    }
    setResult(w);
    const rec = { ...record };
    if (w.who === YOU) rec.w++;
    else if (w.who === CPU) rec.l++;
    else rec.d++;
    setRecord(rec);
    if (game === GAMES - 1) {
      if (!ended.current) {
        ended.current = true;
        const score = rec.w * 3 + rec.d;
        timer.current = window.setTimeout(
          () =>
            onFinish({
              score,
              display: `${score} points`,
              title: rec.w > rec.l ? 'Match won' : rec.w < rec.l ? 'Match lost' : 'Match drawn',
              detail: `Over five games you won ${rec.w}, drew ${rec.d} and lost ${rec.l}.`,
            }),
          1300,
        );
      }
    } else {
      timer.current = window.setTimeout(() => {
        const g = game + 1;
        setGame(g);
        setBoard(Array(9).fill(null));
        setResult(null);
        setTurn(g % 2 === 0 ? YOU : CPU);
      }, 1500);
    }
  };

  // Computer's turn.
  useEffect(() => {
    if (turn !== CPU || result) return;
    const id = window.setTimeout(() => {
      const empty = board.filter((c) => c === null).length;
      const i = Math.random() < SLIP[game] || empty === 9 ? (empty === 9 && Math.random() < 0.5 ? 4 : randomMove(board)) : bestMove(board, CPU);
      const nb = board.slice();
      nb[i] = CPU;
      setBoard(nb);
      after(nb, YOU);
    }, 500);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, result, board, game]);

  const play = (i: number) => {
    if (turn !== YOU || result || board[i]) return;
    const nb = board.slice();
    nb[i] = YOU;
    setBoard(nb);
    after(nb, CPU);
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= 9) play(k - 1);
  });

  const status = result
    ? result.who === YOU
      ? 'You win this game!'
      : result.who === CPU
        ? 'The computer wins this game.'
        : 'A draw.'
    : turn === YOU
      ? 'Your turn — you are X.'
      : 'Computer is thinking…';
  return (
    <Stack>
      <Hud items={[['Game', `${game + 1} / ${GAMES}`], ['W-D-L', `${record.w}-${record.d}-${record.l}`], ['Points', record.w * 3 + record.d], ['Best', best ?? '—']]} />
      <div className="pl-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', maxWidth: 340, gap: 8 }}>
        {board.map((c, i) => {
          const inLine = result?.line.includes(i);
          return (
            <button
              key={i}
              type="button"
              className="pl-cell"
              onClick={() => play(i)}
              disabled={!!c || turn !== YOU || !!result}
              aria-label={`Square ${i + 1}: ${c ?? 'empty'}`}
              style={{ background: inLine ? (result?.who === YOU ? '#D9F7EC' : '#FFE6E2') : '#fff', borderRadius: 14 }}
            >
              {c && <MarkIcon m={c} />}
            </button>
          );
        })}
      </div>
      <Feedback kind={result ? (result.who === YOU ? 'ok' : result.who === CPU ? 'bad' : 'info') : 'info'}>{status}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: TicTacToe,
  scoreOrder: 'higher',
  content: {
    intro:
      'Tic-Tac-Toe against the computer, played as a five-game match. You are X; get three in a row across, down or diagonally before the computer does.\n\nThe computer is loose in the first game and sharpens up as the match goes on — by the last game it rarely makes a mistake. You and the computer take turns to start.',
    howTo: [
      'You play X, the computer plays O.',
      'On your turn, tap an empty square (or press 1–9, counting from the top-left).',
      'Three of your marks in a line wins the game; a full board with no line is a draw.',
      'Play all five games. Who starts alternates each game.',
    ],
    scoring: 'Each win is worth 3 points and each draw 1 point. Your score is the total after five games — higher is better, with 15 the maximum.',
    why: 'Against perfect play, tic-tac-toe is always a draw, so points come from spotting and punishing the computer’s early slips. It is a compact way to practise reading threats and forks.',
    tips: [
      'When you start, the centre or a corner gives you the most ways to make a line.',
      'Look for forks: a move that creates two threats at once cannot be blocked.',
      'Always check whether the computer has two in a row before making your own plan.',
      'In the later games, aim to win the early ones and simply secure draws when the computer starts.',
    ],
    controls: 'Tap or click a square. Keyboard: 1–9 (top-left to bottom-right).',
  },
});
