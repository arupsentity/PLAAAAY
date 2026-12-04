import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Hud, Stack, Feedback, GAME_COLORS } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { COLOURS, MAX_MOVES, SIZE, flood, generate, isDone, region } from '../logic/flood-fill';
import '../styles/puzzle-logic.css';

const PALETTE = GAME_COLORS.slice(0, COLOURS);
const FAIL_SCORE = 99;

function FloodFill({ onFinish, best }: GameProps) {
  const [board, setBoard] = useState<number[]>(() => generate());
  const [moves, setMoves] = useState(0);
  const [over, setOver] = useState<'won' | 'lost' | null>(null);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const owned = useMemo(() => region(board), [board]);

  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    timer.current = window.setTimeout(() => onFinish(r), 1000);
  };

  const choose = (c: number) => {
    if (over || c === board[0]) return;
    const nb = flood(board, c);
    const m = moves + 1;
    setBoard(nb);
    setMoves(m);
    if (isDone(nb)) {
      setOver('won');
      end({ score: m, display: `${m} moves`, title: 'Board flooded', detail: `You filled the whole board with ${MAX_MOVES - m} moves to spare.` });
    } else if (m >= MAX_MOVES) {
      setOver('lost');
      const pct = Math.round((region(nb).size / (SIZE * SIZE)) * 100);
      end({ score: FAIL_SCORE, display: 'Out of moves', title: 'Out of moves', detail: `You flooded ${pct}% of the board before the ${MAX_MOVES} moves ran out.` });
    }
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= COLOURS) choose(k - 1);
  });

  const left = MAX_MOVES - moves;
  return (
    <Stack gap={12}>
      <Hud items={[['Moves', `${moves} / ${MAX_MOVES}`], ['Filled', `${Math.round((owned.size / (SIZE * SIZE)) * 100)}%`], ['Best', best && best < FAIL_SCORE ? best : '—']]} />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`,
          width: '100%',
          maxWidth: 400,
          aspectRatio: '1 / 1',
          borderRadius: 12,
          overflow: 'hidden',
          margin: '0 auto',
          boxShadow: over === 'won' ? '0 0 0 4px #0FAF7F' : over === 'lost' ? '0 0 0 4px #E5402E' : '0 0 0 2px #E8E1D6',
        }}
        aria-label="Colour board"
        role="img"
      >
        {board.map((v, i) => (
          <div key={i} style={{ background: PALETTE[v].hex, transition: 'background-color 0.2s', boxShadow: owned.has(i) && !over ? 'inset 0 0 0 1px rgba(255,255,255,0.25)' : undefined }} />
        ))}
      </div>
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${COLOURS}, minmax(0, 1fr))`, maxWidth: 400, gap: 8 }}>
        {PALETTE.map((c, k) => (
          <button
            key={c.name}
            type="button"
            className="pl-key"
            onClick={() => choose(k)}
            disabled={!!over || k === board[0]}
            aria-label={`${c.name} (key ${k + 1})`}
            style={{ minWidth: 0, background: c.hex, boxShadow: k === board[0] ? 'inset 0 0 0 3px #17133A' : '0 2px 0 rgba(0,0,0,0.15)', opacity: k === board[0] ? 0.4 : 1 }}
          />
        ))}
      </div>
      <Feedback kind={over === 'won' ? 'ok' : over === 'lost' || left <= 3 ? 'bad' : 'info'}>
        {over === 'won' ? 'Flooded!' : over === 'lost' ? 'Out of moves.' : `${left} move${left === 1 ? '' : 's'} left. Your area starts in the top-left corner.`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: FloodFill,
  scoreOrder: 'lower',
  content: {
    intro:
      'Colour Flood starts with a 12x12 patchwork of six colours. You own the patch in the top-left corner, and each time you pick a colour your whole patch changes to it — swallowing every touching square of that colour.\n\nTurn the entire board one colour within 22 moves.',
    howTo: [
      'Your area is the block of matching colour connected to the top-left square.',
      'Tap one of the six colour buttons (or press 1–6). Your area changes to that colour and joins up with any neighbours of the same colour.',
      'Keep growing until the whole board is a single colour.',
      'You have 22 moves. Every board is checked by a solver to be finishable within that limit.',
    ],
    scoring: 'Your score is the number of moves used. Lower is better. Running out of moves ends the game with a score of 99.',
    why: 'Grabbing the biggest patch every turn is tempting but not always best — sometimes a smaller move opens a corridor into a large region. It is a quick lesson in thinking one or two moves ahead.',
    tips: [
      'Aim for the centre of the board early; a central area touches far more squares than one hugging the edge.',
      'Before choosing, look at what colour lies just beyond your border, not only what touches it.',
      'Late in the game, clear up whole colours: if only a few squares of one colour remain, picking it removes them for good.',
      'Watch the moves counter — when you have a few left, count the colours still on the board.',
    ],
    controls: 'Tap or click a colour button. Keyboard: 1–6.',
  },
});
