import { useEffect, useMemo, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { N, knightTargets } from '../logic/knight-tour';
import '../styles/puzzle-logic.css';

const TOTAL = N * N;
const CORNERS = [0, N - 1, N * (N - 1), N * N - 1];

function Knight() {
  return (
    <svg viewBox="0 0 24 24" width="66%" height="66%" aria-hidden="true">
      <path
        d="M7 20 H18 V18.5 C18 15 16.5 12.5 16 10 C15.6 7 14 4.5 10.5 4 L10 2.5 L8.6 4.4 C6.8 5.4 5.6 7.4 5 9.6 L4.2 12.2 C4 12.9 4.6 13.6 5.3 13.4 L7.4 12.7 L9 11.2 C9.6 12.8 8.8 14.4 7.6 15.8 C7.1 16.6 7 17.5 7 18.5 Z"
        fill="#fff"
        stroke={C.ink}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <circle cx={9.3} cy={7.2} r={0.9} fill={C.ink} />
    </svg>
  );
}

function KnightTour({ onFinish, best }: GameProps) {
  const [start] = useState(() => CORNERS[Math.floor(Math.random() * 4)]);
  const [visit, setVisit] = useState<number[]>(() => {
    const v = Array(TOTAL).fill(0);
    v[start] = 1;
    return v;
  });
  const [at, setAt] = useState(start);
  const [over, setOver] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Jump the knight to a highlighted square.' });
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const targets = useMemo(() => (over ? [] : knightTargets(at, visit)), [at, visit, over]);
  const count = visit.filter((x) => x > 0).length;

  const tap = (i: number) => {
    if (over) return;
    if (!targets.includes(i)) {
      if (i !== at) setMsg({ kind: 'bad', text: visit[i] ? 'Already visited — each square only once.' : 'Knights move in an L: two squares one way, one square sideways.' });
      return;
    }
    const v = visit.slice();
    const n = count + 1;
    v[i] = n;
    setVisit(v);
    setAt(i);
    const next = knightTargets(i, v);
    if (n === TOTAL || next.length === 0) {
      setOver(true);
      const full = n === TOTAL;
      setMsg(full ? { kind: 'ok', text: 'Full tour — every square visited!' } : { kind: 'bad', text: `No unvisited squares in reach. You visited ${n} of ${TOTAL}.` });
      if (!ended.current) {
        ended.current = true;
        timer.current = window.setTimeout(
          () =>
            onFinish({
              score: n,
              display: `${n} / ${TOTAL} squares`,
              title: full ? 'Complete tour!' : 'Knight stuck',
              detail: full ? 'The knight visited every square exactly once.' : `The knight ran out of moves with ${TOTAL - n} squares unvisited.`,
            }),
          1200,
        );
      }
    } else setMsg({ kind: 'info', text: `${n} visited — ${next.length} move${next.length === 1 ? '' : 's'} available.` });
  };

  return (
    <Stack>
      <Hud items={[['Visited', `${count} / ${TOTAL}`], ['Moves open', targets.length], ['Best', best ?? '—']]} />
      <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))`, gap: 0, maxWidth: 380, borderRadius: 12, overflow: 'hidden', boxShadow: `0 0 0 3px ${C.ink}` }}>
        {visit.map((v, i) => {
          const r = Math.floor(i / N);
          const c = i % N;
          const dark = (r + c) % 2 === 1;
          const isAt = i === at;
          const isTarget = targets.includes(i);
          return (
            <button
              key={i}
              type="button"
              className="pl-cell"
              onClick={() => tap(i)}
              aria-label={`Row ${r + 1} column ${c + 1}${isAt ? ', knight' : v ? `, visited step ${v}` : isTarget ? ', can move here' : ''}`}
              style={{
                borderRadius: 0,
                boxShadow: isTarget ? `inset 0 0 0 4px ${C.mint}` : 'none',
                background: isAt ? C.violet : v ? (dark ? '#B7A6F0' : '#CFC3F7') : isTarget ? (dark ? '#BFEBD9' : '#D9F7EC') : dark ? '#D9C7AE' : '#F7EEDF',
                color: C.ink,
                fontSize: 'clamp(14px, 4.5vw, 22px)',
              }}
            >
              {isAt ? <Knight /> : v ? v : ''}
            </button>
          );
        })}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: KnightTour,
  scoreOrder: 'higher',
  content: {
    intro:
      'Knight’s Tour asks you to steer a chess knight around a five-by-five board, landing on each square at most once. The knight starts in a corner and moves in its usual L-shape.\n\nThe tour ends when every square has been visited or when the knight has no unvisited square within reach. A complete 25-square tour is possible from every corner.',
    howTo: [
      'The knight starts in a corner, which counts as square 1.',
      'Tap a highlighted square to jump there: two squares in one direction and one to the side.',
      'Each square you land on shows its step number and cannot be visited again.',
      'Keep going until the knight is stuck or the board is full.',
    ],
    scoring: 'Your score is the number of squares visited, including the starting corner. Higher is better; 25 is a perfect tour.',
    why: 'Every jump looks harmless, but squares near the edges have very few ways in or out and are easy to cut off for good. Finishing the tour means planning so that no square is left stranded.',
    tips: [
      'Warnsdorff’s rule: move to the square that has the fewest onward moves. It works surprisingly often.',
      'Visit corners and edge squares early — they have only two or three neighbours and are easy to strand.',
      'The centre square is a hub; save it for when you need a way across the board.',
      'Before jumping, check that you are not leaving an unvisited square with just one remaining way in.',
    ],
    controls: 'Tap or click a highlighted square.',
  },
});
