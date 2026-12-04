import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { SIZE, apply, chooseMove, count, initial, legalMoves } from '../logic/flip-it';
import '../styles/puzzle-logic.css';

const YOU = 1;
const CPU = 2;

function FlipIt({ onFinish, best }: GameProps) {
  const [board, setBoard] = useState<number[]>(initial);
  const [turn, setTurn] = useState(YOU);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [last, setLast] = useState(-1);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Your turn. Dots show where you can play.' });
  const [over, setOver] = useState(false);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const legal = useMemo(() => (turn === YOU && !over ? legalMoves(board, YOU) : []), [board, turn, over]);

  /** Decide whose turn is next after `who` moved on board b (handles passes and game end). */
  const advance = (b: number[], who: number) => {
    const opp = 3 - who;
    if (legalMoves(b, opp).length) {
      setTurn(opp);
      setMsg({ kind: 'info', text: opp === YOU ? 'Your turn.' : 'Computer is thinking…' });
      return;
    }
    if (legalMoves(b, who).length) {
      setTurn(who);
      setMsg(opp === YOU ? { kind: 'bad', text: 'You have no legal move — you pass. Computer plays again.' } : { kind: 'ok', text: 'The computer has no move and passes. Your turn again.' });
      return;
    }
    // Game over.
    setOver(true);
    const mine = count(b, YOU);
    const theirs = count(b, CPU);
    const diff = mine - theirs;
    setMsg({ kind: diff > 0 ? 'ok' : diff < 0 ? 'bad' : 'info', text: `Game over: ${mine} – ${theirs}.` });
    if (!ended.current) {
      ended.current = true;
      timer.current = window.setTimeout(
        () =>
          onFinish({
            score: diff,
            display: `${diff > 0 ? '+' : ''}${diff} discs`,
            title: diff > 0 ? 'You win' : diff < 0 ? 'Computer wins' : 'Draw',
            detail: `Final count: you ${mine}, computer ${theirs}.`,
          }),
        1500,
      );
    }
  };

  const move = (i: number, who: number) => {
    const res = apply(board, i, who);
    if (!res.flipped.length) return;
    setBoard(res.board);
    setFlipped(res.flipped);
    setLast(i);
    advance(res.board, who);
  };

  useEffect(() => {
    if (turn !== CPU || over) return;
    const id = window.setTimeout(() => {
      const m = chooseMove(board, CPU);
      if (m !== null) move(m, CPU);
    }, 650);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, over, board]);

  const tap = (i: number) => {
    if (turn !== YOU || over) return;
    if (!legal.includes(i)) {
      if (board[i] === 0) setMsg({ kind: 'bad', text: 'A move must trap at least one computer disc in a straight line.' });
      return;
    }
    move(i, YOU);
  };

  return (
    <Stack gap={12}>
      <Hud items={[['You', count(board, YOU)], ['Computer', count(board, CPU)], ['Turn', over ? '—' : turn === YOU ? 'You' : 'CPU'], ['Best', best === null ? '—' : `${best > 0 ? '+' : ''}${best}`]]} />
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`, gap: 3, maxWidth: 400, background: '#0E7A5A', padding: 6, borderRadius: 14 }}>
        {board.map((v, i) => {
          const can = legal.includes(i);
          return (
            <button
              key={i}
              type="button"
              className="pl-cell"
              onClick={() => tap(i)}
              aria-label={`Row ${Math.floor(i / SIZE) + 1} column ${(i % SIZE) + 1}: ${v === YOU ? 'yours' : v === CPU ? 'computer' : can ? 'legal move' : 'empty'}`}
              style={{ background: '#14A866', boxShadow: i === last ? 'inset 0 0 0 3px #FFC233' : 'none', borderRadius: 6, cursor: can ? 'pointer' : 'default' }}
            >
              {v !== 0 && (
                <span
                  key={`${i}-${v}`}
                  className={flipped.includes(i) || i === last ? 'pl-pop' : ''}
                  style={{ width: '78%', height: '78%', borderRadius: '50%', background: v === YOU ? C.ink : '#FFFFFF', boxShadow: 'inset 0 -4px 0 rgba(0,0,0,0.22)' }}
                />
              )}
              {v === 0 && can && <span style={{ width: '26%', height: '26%', borderRadius: '50%', background: 'rgba(23,19,58,0.45)' }} />}
            </button>
          );
        })}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: FlipIt,
  scoreOrder: 'higher',
  content: {
    intro:
      'Flip It is a disc-flipping strategy game on a compact six-by-six board, played against the computer. You play dark discs, the computer plays light ones.\n\nPlace a disc so that it traps a straight line of the computer’s discs between your new disc and one you already have; every trapped disc flips to your colour. When neither side can move, the player with more discs wins.',
    howTo: [
      'Small dots mark the squares where you can legally play.',
      'Tap a dotted square. All computer discs trapped in straight lines (across, down or diagonal) between it and your other discs flip to dark.',
      'If you have no legal move, you pass automatically; the same goes for the computer.',
      'The game ends when neither player can move.',
    ],
    scoring: 'Your score is your disc count minus the computer’s disc count at the end. Higher is better; a negative score means the computer won.',
    why: 'The lead swings wildly from move to move, so grabbing the most discs right now is often a mistake. The real battle is over stable squares — corners and edges that can never be flipped back.',
    tips: [
      'Corners can never be flipped. Take them whenever you can.',
      'Avoid the squares diagonally next to an empty corner; they often hand the corner to your opponent.',
      'Fewer discs in the middle of the game can be better — it limits the computer’s choices.',
      'Try to leave the computer with only bad moves, or none at all, forcing it to pass.',
    ],
    controls: 'Tap or click a highlighted square.',
  },
});
