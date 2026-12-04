import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { COLS, ROWS, groupAt, groupScore, hasGroups, makeGrid, removeGroup, tilesLeft, type Grid } from '../logic/tile-collapse';
import '../styles/casual-arcade.css';

const COLOURS = [C.coral, C.sky, C.sun, C.mint];
const CLEAR_BONUS = 500;

function TileCollapse({ onFinish, best }: GameProps) {
  const [grid, setGrid] = useState<Grid>(() => makeGrid(COLOURS.length));
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap a group of two or more matching tiles.' });
  const done = useRef(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const groupKeys = (c: number, r: number) => {
    const g = groupAt(grid, c, r);
    return g.length >= 2 ? new Set(g.map(([x, y]) => `${x},${y}`)) : new Set<string>();
  };

  const tap = (c: number, r: number) => {
    if (done.current) return;
    const g = groupAt(grid, c, r);
    if (g.length < 2) {
      if (g.length === 1) setMsg({ kind: 'bad', text: 'A single tile cannot be cleared.' });
      return;
    }
    const pts = groupScore(g.length);
    const next = removeGroup(grid, g);
    const newScore = score + pts;
    setGrid(next);
    setScore(newScore);
    setHover(new Set());
    setMsg({ kind: 'ok', text: `${g.length} tiles: +${pts}` });
    if (!hasGroups(next)) {
      done.current = true;
      const left = tilesLeft(next);
      const final = newScore + (left === 0 ? CLEAR_BONUS : 0);
      setScore(final);
      setMsg(left === 0 ? { kind: 'ok', text: `Board cleared! +${CLEAR_BONUS} bonus` } : { kind: 'info', text: `No groups left. ${left} tiles remain.` });
      timer.current = window.setTimeout(
        () =>
          onFinish({
            score: final,
            display: `${final} points`,
            title: left === 0 ? 'Board cleared!' : 'No more groups',
            detail: left === 0 ? `You cleared every tile and earned the ${CLEAR_BONUS}-point bonus.` : `You finished with ${left} tile${left === 1 ? '' : 's'} left on the board.`,
          }),
        1100,
      );
    }
  };

  const cells = [];
  for (let r = ROWS - 1; r >= 0; r--)
    for (let c = 0; c < COLS; c++) {
      const v = grid[c][r];
      const k = `${c},${r}`;
      cells.push(
        <button
          key={k}
          type="button"
          className={`ca-tile ${v < 0 ? 'ca-empty' : ''} ${hover.has(k) ? 'ca-hot' : ''}`}
          style={v >= 0 ? { background: COLOURS[v] } : undefined}
          disabled={v < 0}
          aria-label={v < 0 ? 'empty' : `tile colour ${v + 1}`}
          onPointerEnter={(e) => e.pointerType === 'mouse' && v >= 0 && setHover(groupKeys(c, r))}
          onPointerLeave={() => setHover(new Set())}
          onClick={() => tap(c, r)}
        />,
      );
    }

  return (
    <Stack gap={10}>
      <Hud items={[['Score', score], ['Tiles', tilesLeft(grid)], ['Best', best ?? '—']]} />
      <div className="ca-grid" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`, gap: 3, maxWidth: 'min(400px, 46vh)' }}>
        {cells}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: TileCollapse,
  scoreOrder: 'higher',
  content: {
    intro:
      'Tile Collapse is a calm clearing puzzle played on a tall board of coloured tiles. Tap any cluster of two or more touching tiles of the same colour and it disappears; everything above drops down and empty columns slide together.\n\nBig clusters are worth far more than small ones, so the real game is setting up large groups before you pop them.',
    howTo: [
      'Look for two or more tiles of the same colour touching side by side or above and below.',
      'Tap or click one tile in the group to clear the whole group.',
      'Tiles above fall into the gaps, and any empty column closes up from the right.',
      'The game ends when no group of two or more is left anywhere on the board.',
    ],
    scoring: 'Each group scores (n − 1)², where n is the number of tiles in it: 2 tiles = 1 point, 5 tiles = 16, 10 tiles = 81. Clearing the whole board adds a 500-point bonus. Higher is better.',
    why: 'Because the score grows with the square of the group size, the obvious move is often the wrong one. You are constantly weighing a small sure point now against a bigger merge a few moves later.',
    tips: [
      'Clear small groups of a colour that is blocking two halves of a bigger colour from joining.',
      'Work from the bottom when you can: removing low tiles reshuffles everything above them.',
      'Hover with a mouse to preview the size of a group before you commit.',
      'Leave a single colour you are saving until late — one huge final group is worth a lot.',
    ],
    controls: 'Tap or click a tile to clear its group.',
  },
});
