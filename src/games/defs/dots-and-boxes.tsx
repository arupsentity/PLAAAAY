import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { B, H_COUNT, LINE_COUNT, chooseLine, draw } from '../logic/dots-and-boxes';
import '../styles/puzzle-logic.css';

type Who = 'you' | 'cpu';
const M = 30; // margin
const S = 60; // dot spacing
const VB = M * 2 + S * B;
const COL: Record<Who, string> = { you: C.coral, cpu: C.sky };

/** Endpoints of a line in SVG units. */
function geom(line: number): { x1: number; y1: number; x2: number; y2: number; horiz: boolean } {
  if (line < H_COUNT) {
    const r = Math.floor(line / B);
    const c = line % B;
    return { x1: M + c * S, y1: M + r * S, x2: M + (c + 1) * S, y2: M + r * S, horiz: true };
  }
  const k = line - H_COUNT;
  const r = Math.floor(k / (B + 1));
  const c = k % (B + 1);
  return { x1: M + c * S, y1: M + r * S, x2: M + c * S, y2: M + (r + 1) * S, horiz: false };
}

/** Diamond-shaped tap area: the line's endpoints plus the centres either side. Together they tile the board. */
function hitPoly(line: number): string {
  const g = geom(line);
  const mx = (g.x1 + g.x2) / 2;
  const my = (g.y1 + g.y2) / 2;
  const h = S / 2;
  const pts = g.horiz ? [[g.x1, g.y1], [mx, my - h], [g.x2, g.y2], [mx, my + h]] : [[g.x1, g.y1], [mx + h, my], [g.x2, g.y2], [mx - h, my]];
  return pts.map((p) => p.join(',')).join(' ');
}

function DotsAndBoxes({ onFinish, best }: GameProps) {
  const [lines, setLines] = useState<boolean[]>(() => Array(LINE_COUNT).fill(false));
  const [lineOwner, setLineOwner] = useState<(Who | null)[]>(() => Array(LINE_COUNT).fill(null));
  const [boxes, setBoxes] = useState<(Who | null)[]>(() => Array(B * B).fill(null));
  const [turn, setTurn] = useState<Who>('you');
  const [last, setLast] = useState(-1);
  const [over, setOver] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Your turn: tap between two dots to draw a line.' });
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const mine = boxes.filter((b) => b === 'you').length;
  const theirs = boxes.filter((b) => b === 'cpu').length;

  const take = (line: number, who: Who) => {
    if (lines[line] || over) return;
    const res = draw(lines, line);
    const owners = lineOwner.slice();
    owners[line] = who;
    const bx = boxes.slice();
    res.completed.forEach((b) => (bx[b] = who));
    setLines(res.lines);
    setLineOwner(owners);
    setBoxes(bx);
    setLast(line);
    const y = bx.filter((b) => b === 'you').length;
    const c = bx.filter((b) => b === 'cpu').length;
    if (res.lines.every(Boolean)) {
      setOver(true);
      setMsg({ kind: y > c ? 'ok' : y < c ? 'bad' : 'info', text: `All boxes taken: ${y} – ${c}.` });
      if (!ended.current) {
        ended.current = true;
        timer.current = window.setTimeout(
          () =>
            onFinish({
              score: y,
              display: `${y} box${y === 1 ? '' : 'es'}`,
              title: y > c ? 'You win' : y < c ? 'Computer wins' : 'Draw',
              detail: `${y > c ? 'Win' : y < c ? 'Loss' : 'Draw'}: you claimed ${y} boxes and the computer ${c}, out of ${B * B}.`,
            }),
          1400,
        );
      }
      return;
    }
    if (res.completed.length) {
      setMsg(who === 'you' ? { kind: 'ok', text: `Box${res.completed.length > 1 ? 'es' : ''} claimed — go again.` } : { kind: 'bad', text: 'The computer claimed a box and moves again.' });
    } else {
      const next: Who = who === 'you' ? 'cpu' : 'you';
      setTurn(next);
      setMsg({ kind: 'info', text: next === 'you' ? 'Your turn.' : 'Computer is thinking…' });
    }
  };

  useEffect(() => {
    if (turn !== 'cpu' || over) return;
    const id = window.setTimeout(() => take(chooseLine(lines), 'cpu'), 550);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, lines, over]);

  return (
    <Stack gap={12}>
      <Hud items={[['You', mine], ['Computer', theirs], ['Turn', over ? '—' : turn === 'you' ? 'You' : 'CPU'], ['Best', best ?? '—']]} />
      <svg viewBox={`0 0 ${VB} ${VB}`} style={{ width: '100%', maxWidth: 400, display: 'block', margin: '0 auto', touchAction: 'manipulation', background: '#fff', borderRadius: 16, boxShadow: 'inset 0 0 0 2px #E8E1D6' }} role="group" aria-label="Dots and boxes board">
        {boxes.map((o, b) =>
          o ? <rect key={`b${b}`} x={M + (b % B) * S + 4} y={M + Math.floor(b / B) * S + 4} width={S - 8} height={S - 8} rx={8} fill={COL[o]} opacity={0.35} /> : null,
        )}
        {boxes.map((o, b) =>
          o ? (
            <text key={`t${b}`} x={M + (b % B) * S + S / 2} y={M + Math.floor(b / B) * S + S / 2 + 7} textAnchor="middle" fontSize={20} fontWeight={800} fill={C.ink}>
              {o === 'you' ? 'Y' : 'C'}
            </text>
          ) : null,
        )}
        {lines.map((on, l) => {
          const g = geom(l);
          return (
            <line
              key={`l${l}`}
              x1={g.x1}
              y1={g.y1}
              x2={g.x2}
              y2={g.y2}
              stroke={on ? COL[lineOwner[l] ?? 'you'] : '#EFE7DC'}
              strokeWidth={on ? (l === last ? 9 : 7) : 4}
              strokeLinecap="round"
              strokeDasharray={on ? undefined : '2 8'}
            />
          );
        })}
        {Array.from({ length: (B + 1) * (B + 1) }, (_, d) => (
          <circle key={`d${d}`} cx={M + (d % (B + 1)) * S} cy={M + Math.floor(d / (B + 1)) * S} r={6} fill={C.ink} />
        ))}
        {lines.map((on, l) =>
          on ? null : (
            <polygon
              key={`h${l}`}
              points={hitPoly(l)}
              className="pl-dab-hit"
              style={{ cursor: turn === 'you' && !over ? 'pointer' : 'default' }}
              onClick={() => turn === 'you' && take(l, 'you')}
              aria-label={`Line ${l + 1}`}
            />
          ),
        )}
      </svg>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: DotsAndBoxes,
  scoreOrder: 'higher',
  content: {
    intro:
      'Dots & Boxes is the pencil-and-paper game on a five-by-five grid of dots, played against the computer. Players take turns joining two neighbouring dots with a line.\n\nWhoever draws the fourth side of a box claims it and must draw again. When every line is drawn, the player with more of the sixteen boxes wins.',
    howTo: [
      'On your turn, tap the space between two neighbouring dots to draw a line there.',
      'If your line completes a box, it is yours and you take another turn.',
      'Otherwise the computer moves. It also claims boxes and moves again when it completes one.',
      'The game ends when all 40 lines are drawn.',
    ],
    scoring: 'Your score is the number of boxes you claim (out of 16). Higher is better; the result also shows whether you won, lost or drew.',
    why: 'Early on nobody wants to draw the third side of a box, so the game becomes a tense standoff. Eventually someone must open a chain, and the skill is in making sure it is the short chains you hand over and the long ones you collect.',
    tips: [
      'Avoid drawing the third side of any box — it hands that box to your opponent.',
      'Count the long chains forming in the endgame; the player forced to open the first one usually loses.',
      'When you take a long chain, consider leaving the last two boxes for your opponent (a "double-cross") so they have to open the next chain.',
      'Give away the smallest chain available when you have no safe moves left.',
    ],
    controls: 'Tap or click between two dots to draw a line.',
  },
});
