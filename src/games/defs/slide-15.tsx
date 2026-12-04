import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Hud, Stack, Feedback, C, fmtTime } from '../kit/ui';
import { useInterval, useKeyDown } from '../kit/hooks';
import { isSolved, scramble, slide } from '../logic/slide-15';
import '../styles/puzzle-logic.css';

const N = 4;

function Slide15({ onFinish, best }: GameProps) {
  const [board, setBoard] = useState<number[]>(() => scramble(N, 150));
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap a tile in the gap’s row or column.' });
  const [, tick] = useState(0);
  const t0 = useRef(performance.now());
  const ended = useRef(false);
  const endTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(endTimer.current), []);
  useInterval(() => tick((x) => x + 1), solved ? null : 500);

  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    endTimer.current = window.setTimeout(() => onFinish(r), 900);
  };

  const tap = (i: number) => {
    if (solved) return;
    const nb = slide(board, i, N);
    if (!nb) {
      setMsg({ kind: 'bad', text: 'Only tiles in the same row or column as the gap can move.' });
      return;
    }
    const m = moves + 1;
    setBoard(nb);
    setMoves(m);
    setMsg({ kind: 'info', text: ' ' });
    if (isSolved(nb)) {
      setSolved(true);
      const secs = Math.max(1, Math.round((performance.now() - t0.current) / 1000));
      setMsg({ kind: 'ok', text: 'Solved!' });
      end({ score: m, display: `${m} moves`, title: 'Solved!', detail: `You put all fifteen tiles in order in ${m} moves (${fmtTime(secs)}).` });
    }
  };

  useKeyDown((e) => {
    const blank = board.indexOf(0);
    const r = Math.floor(blank / N);
    const c = blank % N;
    let target = -1;
    if (e.key === 'ArrowLeft' && c < N - 1) target = blank + 1;
    else if (e.key === 'ArrowRight' && c > 0) target = blank - 1;
    else if (e.key === 'ArrowUp' && r < N - 1) target = blank + N;
    else if (e.key === 'ArrowDown' && r > 0) target = blank - N;
    else if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    if (target >= 0) tap(target);
  });

  const secs = Math.floor((performance.now() - t0.current) / 1000);
  return (
    <Stack>
      <Hud items={[['Moves', moves], ['Time', fmtTime(secs)], ['Best', best ?? '—']]} />
      <div className="pl-slide" role="grid" aria-label="Sliding tile puzzle">
        {board.map((v, i) => {
          if (v === 0) return null;
          const r = Math.floor(i / N);
          const c = i % N;
          const home = v === i + 1;
          return (
            <button
              key={v}
              type="button"
              className="pl-slide-tile"
              style={{ left: `${c * 25}%`, top: `${r * 25}%` }}
              onPointerDown={(e) => {
                e.preventDefault();
                tap(i);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  tap(i);
                }
              }}
              aria-label={`Tile ${v}`}
            >
              <span style={{ background: home ? C.mint : C.white, color: home ? '#fff' : C.ink }}>{v}</span>
            </button>
          );
        })}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: Slide15,
  scoreOrder: 'lower',
  content: {
    intro:
      'Slide 15 is the classic sliding tile puzzle: fifteen numbered tiles sit in a four-by-four frame with one empty space. The tiles start jumbled and your job is to slide them back into order, 1 to 15, with the gap finishing in the bottom-right corner.\n\nEvery board is scrambled from the solved position using legal slides, so every puzzle can be solved.',
    howTo: [
      'Look for the empty space in the frame.',
      'Tap any tile in the same row or column as the gap — that tile, and any between it and the gap, slide over in one move.',
      'Arrange the top row first (1–4), then the second row (5–8).',
      'Solve the last two rows together, working column by column from the left.',
      'The puzzle ends as soon as every tile is in its home square.',
    ],
    scoring: 'Your score is the number of moves. A slide counts as one move even when it pushes several tiles at once. Lower is better.',
    why: 'The puzzle rewards planning a few slides ahead: putting one tile in place often means temporarily moving others out of the way. Tiles that are already home turn green, so you can see your progress at a glance.',
    tips: [
      'Do not try to place tiles in numerical order everywhere — finish the top row, then the second, and the bottom two rows become a smaller puzzle.',
      'Place the last tile of a row (like 4) by parking it below its corner first, then rotating it in with the tile before it.',
      'Multi-tile slides save moves: tapping the far tile in a row is one move, not three.',
      'If a corner gets stuck, cycling three tiles around a 2x2 block lets you reposition without disturbing finished rows.',
    ],
    controls: 'Tap or click a tile. Keyboard: arrow keys move the tile next to the gap into it.',
  },
});
