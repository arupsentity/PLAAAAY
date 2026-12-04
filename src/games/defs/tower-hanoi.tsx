import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import '../styles/puzzle-logic.css';

const DISCS = 5;
const OPTIMAL = 2 ** DISCS - 1;
const DISC_COLOURS = [C.coral, C.orange, C.sun, C.mint, C.sky];

function TowerShift({ onFinish, best }: GameProps) {
  // pegs[p] = list of disc sizes bottom→top (1 = smallest)
  const [pegs, setPegs] = useState<number[][]>(() => [Array.from({ length: DISCS }, (_, i) => DISCS - i), [], []]);
  const [held, setHeld] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Move the whole tower to the right-hand peg.' });
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState(-1);
  const timer = useRef<number>();
  const shakeTimer = useRef<number>();
  const ended = useRef(false);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(shakeTimer.current);
    },
    [],
  );

  const tapPeg = (p: number) => {
    if (done) return;
    if (held === null) {
      if (!pegs[p].length) {
        setMsg({ kind: 'bad', text: 'That peg is empty — pick a peg with discs.' });
        return;
      }
      setHeld(p);
      setMsg({ kind: 'info', text: 'Now tap the peg to drop it on.' });
      return;
    }
    if (p === held) {
      setHeld(null);
      setMsg({ kind: 'info', text: 'Put back.' });
      return;
    }
    const disc = pegs[held][pegs[held].length - 1];
    const topDest = pegs[p][pegs[p].length - 1];
    if (topDest !== undefined && topDest < disc) {
      setShake(p);
      window.clearTimeout(shakeTimer.current);
      shakeTimer.current = window.setTimeout(() => setShake(-1), 320);
      setMsg({ kind: 'bad', text: 'A disc can only go on an empty peg or a larger disc.' });
      return;
    }
    const next = pegs.map((s) => s.slice());
    next[held].pop();
    next[p].push(disc);
    const m = moves + 1;
    setPegs(next);
    setHeld(null);
    setMoves(m);
    setMsg({ kind: 'info', text: ' ' });
    if (next[2].length === DISCS) {
      setDone(true);
      setMsg({ kind: 'ok', text: m === OPTIMAL ? 'Perfect — the fewest moves possible!' : 'Tower moved!' });
      if (!ended.current) {
        ended.current = true;
        timer.current = window.setTimeout(
          () =>
            onFinish({
              score: m,
              display: `${m} moves`,
              title: m === OPTIMAL ? 'Perfect shift' : 'Tower moved',
              detail: m === OPTIMAL ? `You matched the minimum of ${OPTIMAL} moves.` : `You used ${m} moves; the minimum for five discs is ${OPTIMAL}.`,
            }),
          900,
        );
      }
    }
  };

  useKeyDown((e) => {
    if (e.key === '1' || e.key === '2' || e.key === '3') tapPeg(Number(e.key) - 1);
    else if (e.key === 'Escape') setHeld(null);
  });

  return (
    <Stack>
      <Hud items={[['Moves', moves], ['Minimum', OPTIMAL], ['Best', best ?? '—']]} />
      <div className="pl-row" style={{ flexWrap: 'nowrap', gap: 6, maxWidth: 520, margin: '0 auto', alignItems: 'stretch' }}>
        {pegs.map((stack, p) => (
          <button
            key={p}
            type="button"
            className={`pl-peg-col ${shake === p ? 'pl-shake' : ''}`}
            onClick={() => tapPeg(p)}
            aria-label={`Peg ${p + 1}${p === 2 ? ' (target)' : ''}: ${stack.length} discs${held === p ? ', lifted' : ''}`}
            style={{ background: held === p ? '#EEE9FF' : p === 2 ? '#E9FBF4' : '#FFFFFF', boxShadow: 'inset 0 0 0 2px #E8E1D6' }}
          >
            <div style={{ position: 'absolute', bottom: 10, left: '50%', width: 8, marginLeft: -4, height: 170, background: '#B9B3C9', borderRadius: 4 }} />
            <div style={{ position: 'absolute', bottom: 8, left: '6%', right: '6%', height: 8, background: '#8C86A3', borderRadius: 4 }} />
            <div style={{ height: 16, flex: '0 0 auto' }} />
            {stack.map((d, k) => {
              const lifted = held === p && k === stack.length - 1;
              return (
                <div
                  key={d}
                  style={{
                    position: 'relative',
                    width: `${28 + d * 14}%`,
                    height: 24,
                    marginTop: 3,
                    borderRadius: 12,
                    background: DISC_COLOURS[d - 1],
                    boxShadow: '0 2px 0 rgba(23,19,58,0.2)',
                    transform: lifted ? 'translateY(-34px)' : undefined,
                    transition: 'transform 0.12s',
                  }}
                />
              );
            })}
            <div style={{ position: 'absolute', top: 6, left: 0, right: 0, fontSize: 12, fontWeight: 800, color: C.muted }}>{p === 2 ? 'TARGET' : `PEG ${p + 1}`}</div>
          </button>
        ))}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: TowerShift,
  scoreOrder: 'lower',
  content: {
    intro:
      'Tower Shift is the Tower of Hanoi puzzle with five discs. All the discs start stacked on the left peg, largest at the bottom, and you need to rebuild the same tower on the right-hand peg.\n\nYou may move only one disc at a time, and a disc may never sit on top of a smaller one. The shortest possible solution takes 31 moves.',
    howTo: [
      'Tap a peg to lift its top disc.',
      'Tap another peg to drop the disc there. Tap the same peg again to put it back.',
      'A disc can only land on an empty peg or on a larger disc.',
      'Rebuild the full tower on the peg marked TARGET to finish.',
    ],
    scoring: 'Your score is the number of moves (each disc dropped on a new peg counts as one). Lower is better; 31 is a perfect game.',
    why: 'The puzzle has a neat recursive structure: to move five discs you move four out of the way, move the largest, then move the four back on top. Spotting that pattern turns a confusing shuffle into a steady rhythm.',
    tips: [
      'With an odd number of discs, the smallest disc should first go straight to the target peg.',
      'The smallest disc moves every other turn, always cycling around the pegs in the same direction.',
      'On the turns between, there is only ever one legal move that does not involve the smallest disc.',
      'If you lose track, look for the largest disc not yet in place and work out where the tower above it needs to go.',
    ],
    controls: 'Tap or click a peg to lift, then another peg to drop. Keyboard: 1, 2, 3 select pegs; Escape puts the disc back.',
  },
});
