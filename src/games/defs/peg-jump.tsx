import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { ROWS, applyJump, idx, legalJumps, start } from '../logic/peg-jump';
import '../styles/puzzle-logic.css';

function PegJump({ onFinish, best }: GameProps) {
  const [pegs, setPegs] = useState<boolean[]>(() => start());
  const [sel, setSel] = useState<number | null>(null);
  const [jumps, setJumps] = useState(0);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap a peg that can jump.' });
  const [over, setOver] = useState(false);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const legal = useMemo(() => legalJumps(pegs), [pegs]);
  const movable = useMemo(() => new Set(legal.map((j) => j.from)), [legal]);
  const targets = useMemo(() => (sel === null ? [] : legal.filter((j) => j.from === sel)), [legal, sel]);
  const left = pegs.filter(Boolean).length;

  const tap = (i: number) => {
    if (over) return;
    const j = targets.find((t) => t.to === i);
    if (j) {
      const np = applyJump(pegs, j);
      setPegs(np);
      setSel(null);
      setJumps((x) => x + 1);
      const remaining = np.filter(Boolean).length;
      if (legalJumps(np).length === 0) {
        setOver(true);
        setMsg({ kind: remaining === 1 ? 'ok' : 'info', text: remaining === 1 ? 'One peg left — perfect!' : `No jumps left. ${remaining} pegs remain.` });
        if (!ended.current) {
          ended.current = true;
          timer.current = window.setTimeout(
            () =>
              onFinish({
                score: remaining,
                display: `${remaining} peg${remaining === 1 ? '' : 's'} left`,
                title: remaining === 1 ? 'Perfect finish' : remaining <= 3 ? 'Nicely done' : 'No jumps left',
                detail: remaining === 1 ? 'You cleared the board down to a single peg.' : `You made ${jumps + 1} jumps before getting stuck with ${remaining} pegs.`,
              }),
            1100,
          );
        }
      } else setMsg({ kind: 'ok', text: `${remaining} pegs left.` });
      return;
    }
    if (pegs[i]) {
      if (sel === i) {
        setSel(null);
        return;
      }
      if (movable.has(i)) {
        setSel(i);
        setMsg({ kind: 'info', text: 'Now tap a highlighted hole.' });
      } else setMsg({ kind: 'bad', text: 'That peg has no jump available.' });
    } else if (sel !== null) setMsg({ kind: 'bad', text: 'You can only land two holes away, jumping over a peg.' });
  };

  return (
    <Stack>
      <Hud items={[['Pegs left', left], ['Jumps', jumps], ['Best', best ?? '—']]} />
      <div style={{ width: '100%', maxWidth: 380, margin: '0 auto', padding: '14px 8px', background: '#F4E3C8', borderRadius: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {Array.from({ length: ROWS }, (_, r) => (
          <div key={r} style={{ display: 'flex', justifyContent: 'center', gap: '3%' }}>
            {Array.from({ length: r + 1 }, (_, c) => {
              const i = idx(r, c);
              const has = pegs[i];
              const isSel = sel === i;
              const isTarget = targets.some((t) => t.to === i);
              return (
                <button
                  key={i}
                  type="button"
                  className="pl-peg"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    tap(i);
                  }}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(i))}
                  aria-label={`Hole row ${r + 1} position ${c + 1}: ${has ? 'peg' : 'empty'}${isTarget ? ', landing spot' : ''}`}
                  style={{
                    width: '16.5%',
                    background: has ? (isSel ? C.violet : C.coral) : isTarget ? '#C9F2E3' : '#C9AE88',
                    boxShadow: has
                      ? `inset 0 -5px 0 rgba(0,0,0,0.18)${movable.has(i) && !over && !isSel ? `, 0 0 0 3px ${C.sun}` : ''}`
                      : isTarget
                        ? `inset 0 0 0 3px ${C.mint}`
                        : 'inset 0 4px 6px rgba(0,0,0,0.25)',
                    transform: isSel ? 'scale(1.08)' : undefined,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PegJump,
  scoreOrder: 'lower',
  content: {
    intro:
      'Peg Jump is a solitaire puzzle on a triangle of fifteen holes. Fourteen holes start with pegs and one, chosen at random, is empty.\n\nJump pegs over each other to remove them, like draughts. The game ends when no jump is possible, and the fewer pegs you leave behind the better — one is the ideal.',
    howTo: [
      'Tap a peg. Pegs that can move have a yellow ring.',
      'Highlighted holes show where it can land: two holes away in a straight line, jumping over a neighbouring peg into an empty hole.',
      'Tap a highlighted hole to jump. The peg you jumped over is removed.',
      'Keep jumping until no moves are left.',
    ],
    scoring: 'Your score is the number of pegs left when no jumps remain. Lower is better; 1 is a perfect game.',
    why: 'Every jump removes a peg, so the game always ends within 13 moves — but stranded pegs in far corners are easy to create and impossible to rescue. Good play means thinking about which pegs will still have partners later on.',
    tips: [
      'Corners are the hardest pegs to remove; clear them while they still have neighbours to jump.',
      'Avoid leaving pegs isolated with empty holes all around them — they can never be taken.',
      'Pegs moving along the bottom row have more options than those near the top point.',
      'Every starting hole can be cleared to one peg, so if you end with more, there was a better line.',
    ],
    controls: 'Tap or click a peg, then tap a highlighted hole. Keyboard: Tab to a hole, Enter or Space to select.',
  },
});
