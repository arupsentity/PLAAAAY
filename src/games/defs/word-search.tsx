import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { C, Feedback, Hud, Stack, fmtTime } from '../kit/ui';
import { useInterval, useStopwatch } from '../kit/hooks';
import { cellsOf, lineCells, makeWordSearch, matchSelection, type WordSearch } from '../logic/word-search';
import '../styles/word.css';

const FOUND_COLOURS = [C.mint, C.sky, C.pink, C.orange, C.lime, C.teal];

function WordSearchGame({ onFinish, best }: GameProps) {
  const [ws] = useState<WordSearch>(() => makeWordSearch());
  const [found, setFound] = useState<string[]>([]);
  const [anchor, setAnchor] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  const [bad, setBad] = useState<number[]>([]);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap the first and last letter of a word, or drag across it.' });
  const [secs, setSecs] = useState(0);
  const watch = useStopwatch();
  const done = useRef(false);
  const badTimer = useRef<number>();
  const dragRef = useRef<{ from: number; to: number } | null>(null);

  useEffect(() => () => window.clearTimeout(badTimer.current), []);
  useInterval(() => setSecs(watch.elapsed() / 1000), done.current ? null : 250);

  // Colour per found cell.
  const cellColour = new Map<number, string>();
  found.forEach((w, i) => {
    const p = ws.placements.find((x) => x.word === w);
    if (p) for (const cell of cellsOf(p)) cellColour.set(cell, FOUND_COLOURS[i % FOUND_COLOURS.length]);
  });

  const attempt = (a: number, b: number) => {
    const p = matchSelection(ws, a, b);
    if (p && !found.includes(p.word)) {
      const next = [...found, p.word];
      setFound(next);
      setMsg({ kind: 'ok', text: `Found ${p.word.toUpperCase()}` });
      if (next.length === ws.placements.length && !done.current) {
        done.current = true;
        const s = Math.max(1, Math.round(watch.elapsed() / 1000));
        setSecs(s);
        onFinish({ score: s, display: `${s} s`, title: 'All found', detail: `You found all six words in the "${ws.category}" grid in ${fmtTime(s)}.` });
      }
      return;
    }
    if (p) {
      setMsg({ kind: 'info', text: `${p.word.toUpperCase()} is already found` });
      return;
    }
    const cells = lineCells(a, b) ?? [a, b];
    setBad(cells);
    setMsg({ kind: 'bad', text: lineCells(a, b) ? 'Not one of the words' : 'Words run in straight lines' });
    window.clearTimeout(badTimer.current);
    badTimer.current = window.setTimeout(() => setBad([]), 450);
  };

  const cellAt = (x: number, y: number): number | null => {
    const el = document.elementFromPoint(x, y);
    const v = el instanceof HTMLElement ? el.dataset.wdCell : undefined;
    return v === undefined ? null : Number(v);
  };

  const onDown = (e: React.PointerEvent) => {
    if (done.current) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i === null) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is optional */
    }
    dragRef.current = { from: i, to: i };
    setDrag(dragRef.current);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i === null || i === d.to) return;
    dragRef.current = { from: d.from, to: i };
    setDrag(dragRef.current);
  };
  const onUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d || done.current) return;
    if (d.from !== d.to) {
      setAnchor(null);
      attempt(d.from, d.to);
    } else if (anchor === null) {
      setAnchor(d.from);
    } else if (anchor === d.from) {
      setAnchor(null);
    } else {
      const a = anchor;
      setAnchor(null);
      attempt(a, d.from);
    }
  };

  const preview = new Set<number>(drag && drag.from !== drag.to ? lineCells(drag.from, drag.to) ?? [] : []);
  const badSet = new Set(bad);

  return (
    <Stack gap={10}>
      <Hud items={[['Time', fmtTime(secs)], ['Found', `${found.length} / ${ws.placements.length}`], ['Best', best ? `${best} s` : '—']]} />
      <span className="wd-hint">{ws.category}</span>
      <div
        className="wd-ws-grid"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => {
          dragRef.current = null;
          setDrag(null);
        }}
      >
        {ws.grid.map((ch, i) => {
          const colour = cellColour.get(i);
          const cls = badSet.has(i) ? 'bad' : anchor === i || drag?.from === i ? 'anchor' : preview.has(i) ? 'sel' : '';
          return (
            <div
              key={i}
              data-wd-cell={i}
              className={`wd-ws-cell ${cls}`}
              style={colour && !cls ? { background: colour, color: '#fff' } : undefined}
              aria-label={`Row ${Math.floor(i / 8) + 1}, column ${(i % 8) + 1}: ${ch}`}
            >
              {ch}
            </div>
          );
        })}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
      <div className="wd-ws-list">
        {ws.placements.map((p) => (
          <span key={p.word} className={`wd-chip ${found.includes(p.word) ? 'done' : ''}`}>
            {p.word}
          </span>
        ))}
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: WordSearchGame,
  scoreOrder: 'lower',
  content: {
    intro:
      'Word Search hides six words from one theme in an 8 by 8 grid of letters. The theme and the six words are listed; your job is to find where each one is hiding.\n\nWords can run across, down or diagonally, and they can be written forwards or backwards. The clock runs until the last word is found.',
    howTo: [
      'Check the theme and the list of six words under the grid.',
      'Find a word in the grid, then tap its first letter and its last letter. You can also drag from one end to the other.',
      'A correct word is coloured in and crossed off the list.',
      'Tap a highlighted starting letter again to cancel it.',
      'Find all six words to stop the clock.',
    ],
    scoring: 'Your score is the time in seconds it takes to find all six words. Lower is better.',
    why: 'Searching a grid means holding a word in mind while your eyes sweep in eight directions at once. Backwards and diagonal words break the habit of reading left to right, which is what makes them hard to spot.',
    tips: [
      'Hunt for a rare letter in the word, such as K, W, Y or Z, rather than its first letter.',
      'Find the long words first; they have fewer places they can fit.',
      'When you spot the first letter, check all eight neighbours for the second letter.',
      'Do not forget words written backwards, from right to left or bottom to top.',
    ],
    controls: 'Tap the first and last letters, or drag across a word. Works with mouse and touch.',
  },
});
