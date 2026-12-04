import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Hud, Stack, Feedback } from '../kit/ui';
import { useKeyDown, useSwipe, type SwipeDir } from '../kit/hooks';
import { canMove, move, newBoard, spawn } from '../logic/double-up';
import '../styles/puzzle-logic.css';

const GOAL = 2048;

const TILE: Record<number, [string, string]> = {
  2: ['#FFF3D6', '#17133A'],
  4: ['#FFE3A3', '#17133A'],
  8: ['#FFC233', '#17133A'],
  16: ['#FF8A2B', '#FFFFFF'],
  32: ['#FF5A47', '#FFFFFF'],
  64: ['#FF73B9', '#FFFFFF'],
  128: ['#7A5CFF', '#FFFFFF'],
  256: ['#3DA5FF', '#FFFFFF'],
  512: ['#18B6C9', '#FFFFFF'],
  1024: ['#1FC995', '#FFFFFF'],
  2048: ['#17133A', '#FFC233'],
};

function DoubleUp({ onFinish, best }: GameProps) {
  const [board, setBoard] = useState<number[]>(() => newBoard());
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [pops, setPops] = useState<number[]>([]);
  const [spawned, setSpawned] = useState(-1);
  const [gain, setGain] = useState(0);
  const [over, setOver] = useState(false);
  const ended = useRef(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    setOver(true);
    timer.current = window.setTimeout(() => onFinish(r), 1100);
  };

  const go = (dir: SwipeDir) => {
    if (over) return;
    const res = move(board, dir);
    if (!res.moved) return;
    const sp = spawn(res.board);
    const s = score + res.gained;
    const m = moves + 1;
    setBoard(sp.board);
    setScore(s);
    setMoves(m);
    setPops(res.merged);
    setSpawned(sp.at);
    setGain(res.gained);
    const top = Math.max(...sp.board);
    if (top >= GOAL) {
      end({ score: s, display: `${s} points`, title: 'Target reached!', detail: `You built a ${top} tile in ${m} moves.` });
    } else if (!canMove(sp.board)) {
      end({ score: s, display: `${s} points`, title: 'No moves left', detail: `The board filled up after ${m} moves. Your biggest tile was ${top}.` });
    }
  };

  const swipe = useSwipe(go);
  useKeyDown((e) => {
    const map: Record<string, SwipeDir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
    const d = map[e.key];
    if (!d) return;
    e.preventDefault();
    go(d);
  });

  const top = Math.max(...board);
  return (
    <Stack>
      <Hud items={[['Score', score], ['Biggest', top], ['Moves', moves], ['Best', best ?? '—']]} />
      <div className="pl-merge" {...swipe} aria-label="Merge board. Swipe or use arrow keys." role="application">
        {board.map((v, i) => {
          const [bg, fg] = TILE[v] ?? ['#17133A', '#FFFFFF'];
          const anim = pops.includes(i) || i === spawned;
          return (
            <div key={anim ? `${i}-${moves}` : i} className="pl-merge-cell">
              {v > 0 && (
                <div
                  className={anim ? 'pl-pop' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 10,
                    background: bg,
                    color: fg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: v >= 1024 ? 'clamp(16px, 5vw, 28px)' : v >= 128 ? 'clamp(19px, 6vw, 32px)' : 'clamp(22px, 7vw, 38px)',
                    fontWeight: 800,
                  }}
                >
                  {v}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Feedback kind={over ? 'info' : gain ? 'ok' : undefined}>{over ? 'Game over' : gain ? `+${gain}` : 'Swipe on the board or use the arrow keys.'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: DoubleUp,
  scoreOrder: 'higher',
  content: {
    intro:
      'Double Up is a sliding merge puzzle on a four-by-four board. Every swipe pushes all the tiles as far as they will go in that direction, and two tiles with the same number that collide join into one tile worth double.\n\nAfter each move a new 2 (or occasionally a 4) appears in an empty square. Keep merging to build a 2048 tile before the board jams.',
    howTo: [
      'Swipe up, down, left or right on the board (or press the arrow keys).',
      'All tiles slide that way; matching pairs merge into one tile with double the value.',
      'A new small tile appears after every move that changes the board.',
      'The game ends when you make a 2048 tile, or when the board is full and nothing can merge.',
    ],
    scoring: 'Every merge adds the value of the new tile to your score — joining two 64s earns 64 + 64 = 128 points. Higher is better.',
    why: 'Each move is simple, but the board punishes carelessness: one stray swipe can strand a big tile in the middle. Good runs come from keeping the board organised and thinking about where the next tile will land.',
    tips: [
      'Pick a corner for your biggest tile and keep it there.',
      'Use mostly two or three directions; save the fourth for emergencies.',
      'Keep your row of large tiles in order (for example 256, 128, 64, 32) so they can merge in a chain.',
      'Before swiping, check where the empty squares will be — that is where the new tile can appear.',
    ],
    controls: 'Swipe on the board, or drag with the mouse. Keyboard: arrow keys or W A S D.',
  },
});
