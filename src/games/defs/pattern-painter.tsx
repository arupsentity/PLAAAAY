import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, GBtn, TimeBar, GAME_COLORS, C } from '../kit/ui';
import { useInterval, useKeyDown } from '../kit/hooks';
import { LEVELS, accuracy, makePattern } from '../logic/pattern-painter';
import '../styles/casual-arcade.css';

const PALETTE = GAME_COLORS.slice(0, 5);
const PASS = 50;

function PatternPainter({ onFinish, best }: GameProps) {
  const [level, setLevel] = useState(0);
  const [target, setTarget] = useState<number[]>(() => makePattern(LEVELS[0].size, LEVELS[0].colours));
  const [painted, setPainted] = useState<(number | null)[]>(() => Array(LEVELS[0].size ** 2).fill(null));
  const [colour, setColour] = useState(0);
  const [left, setLeft] = useState(LEVELS[0].seconds);
  const [checked, setChecked] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const deadline = useRef(performance.now() + LEVELS[0].seconds * 1000);
  const painting = useRef(false);
  const checking = useRef(false);
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  const results = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const L = LEVELS[level];
  const size = L.size;

  const check = (paintedNow: (number | null)[]) => {
    if (checking.current || done.current) return;
    checking.current = true;
    const acc = accuracy(target, paintedNow);
    results.current.push(acc);
    const newTotal = total + acc;
    setChecked(acc);
    setTotal(newTotal);
    const last = level === LEVELS.length - 1;
    const failed = acc < PASS;
    timers.current.push(
      window.setTimeout(() => {
        if (last || failed) {
          done.current = true;
          const n = results.current.length;
          onFinish({
            score: newTotal,
            display: `${newTotal} points`,
            title: failed ? 'Pattern lost' : 'All patterns painted!',
            detail: failed
              ? `Level ${n} came out at ${acc}% (below ${PASS}%). Levels played: ${n}, average accuracy ${Math.round(newTotal / n)}%.`
              : `You finished all ${n} levels with an average accuracy of ${Math.round(newTotal / n)}%.`,
          });
          return;
        }
        const nl = level + 1;
        const N = LEVELS[nl];
        setLevel(nl);
        setTarget(makePattern(N.size, N.colours));
        setPainted(Array(N.size * N.size).fill(null));
        setColour(0);
        setChecked(null);
        checking.current = false;
        setLeft(N.seconds);
        deadline.current = performance.now() + N.seconds * 1000;
      }, 1600),
    );
  };

  useInterval(
    () => {
      const l = Math.max(0, (deadline.current - performance.now()) / 1000);
      setLeft(l);
      if (l <= 0) check(painted);
    },
    checked === null ? 100 : null,
  );

  const paint = (i: number) => {
    if (checked !== null || done.current || painted[i] === colour) return;
    const next = painted.slice();
    next[i] = colour;
    setPainted(next);
    if (next.every((v, j) => v === target[j])) check(next);
  };

  const cellFromPoint = (x: number, y: number): number | null => {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    const d = el?.closest('[data-pi]') as HTMLElement | null;
    return d ? Number(d.dataset.pi) : null;
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= L.colours) setColour(k - 1);
    else if (e.key === 'Enter' && checked === null) {
      e.preventDefault();
      check(painted);
    }
  });

  const cellState = (i: number): boolean => checked !== null && painted[i] !== target[i];

  return (
    <Stack gap={10}>
      <Hud items={[['Level', `${level + 1} / ${LEVELS.length}`], ['Size', `${size}×${size}`], ['Score', total], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / L.seconds} />
      <div className="g-row" style={{ alignItems: 'center', gap: 14, width: '100%' }}>
        <div style={{ width: 'min(150px, 15vh)', textAlign: 'center' }}>
          <div className="g-muted" style={{ marginBottom: 4 }}>Target</div>
          <div className="ca-grid" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, gap: 2 }}>
            {target.map((v, i) => (
              <div key={i} style={{ aspectRatio: '1', background: PALETTE[v].hex, borderRadius: 3, border: `1px solid ${C.ink}` }} />
            ))}
          </div>
        </div>
        <div
          className="ca-grid"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, gap: 3, width: 'min(330px, 36vh)', touchAction: 'none' }}
          onPointerDown={(e) => {
            painting.current = true;
            const i = cellFromPoint(e.clientX, e.clientY);
            if (i !== null) paint(i);
          }}
          onPointerMove={(e) => {
            if (!painting.current) return;
            const i = cellFromPoint(e.clientX, e.clientY);
            if (i !== null) paint(i);
          }}
          onPointerUp={() => (painting.current = false)}
          onPointerCancel={() => (painting.current = false)}
          onPointerLeave={() => (painting.current = false)}
          role="grid"
          aria-label="Your canvas"
        >
          {painted.map((v, i) => (
            <button
              key={`${level}-${i}`}
              type="button"
              data-pi={i}
              className="ca-tile"
              aria-label={`Cell ${i + 1}: ${v === null ? 'empty' : PALETTE[v].name}`}
              onKeyDown={(e) => {
                if (e.key === ' ') {
                  e.preventDefault();
                  paint(i);
                }
              }}
              style={{
                background: v === null ? '#fffaf1' : PALETTE[v].hex,
                borderRadius: 6,
                borderColor: cellState(i) ? C.bad : C.ink,
                borderWidth: cellState(i) ? 4 : 2,
                borderStyle: v === null ? 'dashed' : 'solid',
              }}
            />
          ))}
        </div>
      </div>
      <div className="ca-pp-palette">
        {PALETTE.slice(0, L.colours).map((p, i) => (
          <button key={p.name} type="button" className={`ca-pp-swatch ${colour === i ? 'ca-sel' : ''}`} style={{ background: p.hex }} onClick={() => setColour(i)} aria-label={`${p.name} (key ${i + 1})`} aria-pressed={colour === i} />
        ))}
        <GBtn variant="primary" onClick={() => check(painted)} disabled={checked !== null}>
          Check
        </GBtn>
      </div>
      <Feedback kind={checked === null ? 'info' : checked >= 80 ? 'ok' : 'bad'}>
        {checked === null ? `${Math.ceil(left)} s left — copy the target, then press Check.` : `${checked}% accurate${checked < PASS ? ' — below 50%, game over.' : '!'}`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PatternPainter,
  scoreOrder: 'higher',
  content: {
    intro:
      'Pattern Painter shows you a small coloured grid and an empty canvas of the same size. Pick colours from the palette and paint the canvas until it matches the target, before the timer runs out.\n\nThe grids grow from 3×3 to 6×6 over eight levels, and more colours join the palette as you go.',
    howTo: [
      'Choose a colour from the palette under the canvas.',
      'Tap cells to paint them, or drag across several cells to paint a line.',
      'Press Check when you think your canvas matches. A perfect copy is checked automatically.',
      'If the timer runs out, whatever you have painted is checked.',
      'Score at least 50% on a level to carry on to the next one.',
    ],
    scoring: 'Each level is scored as the percentage of cells you painted correctly. Your score is the sum over all levels you play, so eight perfect levels make 800. Falling below 50% on a level ends the game. Higher is better.',
    why: 'Copying a pattern quickly means holding part of it in mind while your eyes move between two grids. Spotting the symmetry many targets have lets you paint in chunks rather than cell by cell.',
    tips: [
      'Paint all the cells of one colour before switching to the next — swapping colours costs time.',
      'Many patterns are mirrored left to right; paint one half and copy it across.',
      'Start with the colour that covers the most cells, then fill in the details.',
      'Use number keys to switch colours instantly on a keyboard.',
    ],
    controls: 'Tap or drag to paint, tap a swatch to change colour. Keyboard: 1–5 choose a colour, Enter to check.',
  },
});
