import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { SIZE, anchorFor, canPlace, emptyBoard, fitsAnywhere, place, placementPoints, randomPiece, type Board, type Piece } from '../logic/block-fit';
import '../styles/casual-arcade.css';

const COLOURS = [C.coral, C.sky, C.sun, C.mint, C.violet];
const newTray = (): (Piece | null)[] => [randomPiece(5), randomPiece(5), randomPiece(5)];

function Mini({ p }: { p: Piece }) {
  const s = 100 / Math.max(p.w, p.h, 3);
  return (
    <svg viewBox="0 0 100 100" width="100%" style={{ maxWidth: 76, display: 'block' }} aria-hidden="true">
      {p.cells.map(([r, c], i) => (
        <rect
          key={i}
          x={(100 - p.w * s) / 2 + c * s + 1}
          y={(100 - p.h * s) / 2 + r * s + 1}
          width={s - 2}
          height={s - 2}
          rx={3}
          fill={COLOURS[p.colour]}
          stroke={C.ink}
          strokeWidth={2}
        />
      ))}
    </svg>
  );
}

function BlockFit({ onFinish, best }: GameProps) {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [tray, setTray] = useState<(Piece | null)[]>(newTray);
  const [sel, setSel] = useState<number | null>(0);
  const [ghost, setGhost] = useState<[number, number] | null>(null);
  const [flash, setFlash] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Pick a piece, then tap the board to place it.' });
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const piece = sel !== null ? tray[sel] : null;

  const ghostCells = new Set<number>();
  let ghostOk = false;
  if (piece && ghost) {
    ghostOk = canPlace(board, piece, ghost[0], ghost[1]);
    for (const [dr, dc] of piece.cells) {
      const r = ghost[0] + dr;
      const c = ghost[1] + dc;
      if (r < SIZE && c < SIZE) ghostCells.add(r * SIZE + c);
    }
  }

  const commit = (ar: number, ac: number) => {
    if (!piece || sel === null || done.current) return;
    if (!canPlace(board, piece, ar, ac)) {
      setMsg({ kind: 'bad', text: 'That piece does not fit there.' });
      return;
    }
    const res = place(board, piece, ar, ac);
    const pts = placementPoints(piece.cells.length, res.lines);
    const newScore = score + pts;
    setScore(newScore);
    setLines((l) => l + res.lines);
    setBoard(res.board);
    setGhost(null);
    if (res.cleared.length) {
      setFlash(new Set(res.cleared));
      timers.current.push(window.setTimeout(() => setFlash(new Set()), 300));
    }
    setMsg(res.lines ? { kind: 'ok', text: `${res.lines} line${res.lines > 1 ? 's' : ''} cleared! +${pts}` } : { kind: 'ok', text: `+${pts}` });
    let nt = tray.map((p, i) => (i === sel ? null : p));
    if (nt.every((p) => p === null)) nt = newTray();
    setTray(nt);
    const nextSel = nt.findIndex((p) => p !== null && fitsAnywhere(res.board, p));
    setSel(nextSel >= 0 ? nextSel : nt.findIndex((p) => p !== null));
    if (nextSel < 0) {
      done.current = true;
      setMsg({ kind: 'bad', text: 'No piece fits — game over.' });
      timers.current.push(
        window.setTimeout(
          () =>
            onFinish({
              score: newScore,
              display: `${newScore} points`,
              title: 'No room left',
              detail: `None of your pieces would fit. You cleared ${lines + res.lines} line${lines + res.lines === 1 ? '' : 's'}.`,
            }),
          1200,
        ),
      );
    }
  };

  const onCellPointer = (e: React.PointerEvent, r: number, c: number) => {
    if (!piece || done.current) return;
    const [ar, ac] = anchorFor(piece, r, c);
    // Mouse: place immediately (ghost already shown on hover). Touch/pen: first tap previews, second tap on the same spot places.
    if (e.pointerType === 'mouse' || (ghost && ghost[0] === ar && ghost[1] === ac)) commit(ar, ac);
    else {
      setGhost([ar, ac]);
      setMsg(canPlace(board, piece, ar, ac) ? { kind: 'info', text: 'Tap again to place, or tap elsewhere to move it.' } : { kind: 'bad', text: 'It will not fit there — try another spot.' });
    }
  };

  useKeyDown((e) => {
    if (done.current) return;
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      const i = Number(e.key) - 1;
      if (tray[i]) {
        setSel(i);
        setGhost(null);
      }
      return;
    }
    if (!piece) return;
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (e.key in d) {
      e.preventDefault();
      const [gr, gc] = ghost ?? [0, 0];
      const nr = Math.max(0, Math.min(SIZE - piece.h, gr + (ghost ? d[e.key][0] : 0)));
      const nc = Math.max(0, Math.min(SIZE - piece.w, gc + (ghost ? d[e.key][1] : 0)));
      setGhost([nr, nc]);
    } else if ((e.key === 'Enter' || e.key === ' ') && ghost) {
      e.preventDefault();
      commit(ghost[0], ghost[1]);
    }
  });

  return (
    <Stack gap={10}>
      <Hud items={[['Score', score], ['Lines', lines], ['Best', best ?? '—']]} />
      <div
        className="ca-grid"
        style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`, gap: 3, maxWidth: 'min(400px, 46vh)', background: C.line, border: `2px solid ${C.ink}`, borderRadius: 12, padding: 4 }}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setGhost(null)}
      >
        {board.map((v, i) => {
          const r = Math.floor(i / SIZE);
          const c = i % SIZE;
          const g = ghostCells.has(i);
          let bg = v >= 0 ? COLOURS[v] : '#fffaf1';
          if (g && v < 0) bg = ghostOk && piece ? COLOURS[piece.colour] + '80' : '#f6b2a9';
          if (flash.has(i)) bg = '#ffffff';
          return (
            <button
              key={i}
              type="button"
              className="ca-tile"
              style={{ background: bg, borderWidth: v >= 0 ? 2 : 1, borderColor: g && !ghostOk ? C.bad : v >= 0 ? C.ink : '#d9cfbf', borderRadius: 5 }}
              aria-label={`row ${r + 1}, column ${c + 1}${v >= 0 ? ', filled' : ''}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && piece && setGhost(anchorFor(piece, r, c))}
              onPointerDown={(e) => onCellPointer(e, r, c)}
            />
          );
        })}
      </div>
      <div className="ca-bf-tray">
        {tray.map((p, i) => (
          <button
            key={p ? p.id : `e${i}`}
            type="button"
            disabled={!p}
            className={`ca-bf-slot ${sel === i && p ? 'ca-sel' : ''} ${p && !fitsAnywhere(board, p) ? 'ca-nofit' : ''}`}
            onClick={() => {
              if (!p) return;
              setSel(i);
              setGhost(null);
            }}
            aria-label={p ? `Piece ${i + 1}, ${p.cells.length} squares` : 'Placed'}
          >
            {p ? <Mini p={p} /> : <span className="g-muted">placed</span>}
          </button>
        ))}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: BlockFit,
  scoreOrder: 'higher',
  content: {
    intro:
      'Block Fit is a placement puzzle on an eight-by-eight board. You are offered three pieces at a time; place each one somewhere on the board, and any row or column you fill completely is cleared.\n\nPieces cannot be rotated, and once all three are placed you get a fresh set. The game ends when none of your remaining pieces will fit.',
    howTo: [
      'Tap one of the three pieces under the board to select it.',
      'Tap a square on the board: a ghost shows where the piece would go (red if it does not fit). Tap the same spot again to place it. With a mouse, the ghost follows the pointer and one click places.',
      'Fill an entire row or column to clear it and free up space.',
      'When all three pieces are placed, three new ones appear.',
      'The game is over when no offered piece fits anywhere on the board.',
    ],
    scoring: 'Every square you place scores 1 point. Clearing lines adds 10 × lines² points in one go — 10 for one line, 40 for two at once, 90 for three. Higher is better.',
    why: 'Because pieces cannot be rotated and you see all three in advance, every placement is a small planning problem. Keeping the board open for the awkward long pieces matters more than clearing lines quickly.',
    tips: [
      'Keep a few long empty rows and columns for the five-long bars and the 3×3 square.',
      'Place the hardest piece of the three first, while there is still the most room.',
      'Aim to finish a row and a column with the same piece for a double clear.',
      'Pieces shown faded cannot fit anywhere right now — plan clears to make room for them.',
    ],
    controls: 'Tap a piece, then tap the board twice (once to preview, once to place). Mouse: hover and click. Keyboard: 1–3 pick a piece, arrows move it, Enter places.',
  },
});
