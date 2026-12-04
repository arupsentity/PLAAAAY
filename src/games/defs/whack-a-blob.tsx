import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useInterval, useKeyDown } from '../kit/hooks';
import { pick, chance, rand } from '../kit/rng';
import '../styles/reaction-quick.css';

const DURATION = 45;
const BLOB_POINTS = 10;
const GRUMP_PENALTY = 15;

type Kind = 'blob' | 'grump';
interface Critter {
  id: number;
  kind: Kind;
  until: number;
  hit: boolean;
}

function CritterView({ c }: { c: Critter }) {
  const blob = c.kind === 'blob';
  return (
    <div className={`rq-critter ${c.hit ? 'rq-hit' : ''}`}>
      <div className={blob ? 'rq-blob-body' : 'rq-grump-body'}>
        <span className="rq-eye" style={{ left: '28%' }} />
        <span className="rq-eye" style={{ right: '28%' }} />
        {!blob && (
          <>
            <span className="rq-brow" style={{ left: '22%', transform: 'rotate(20deg)' }} />
            <span className="rq-brow" style={{ right: '22%', transform: 'rotate(-20deg)' }} />
          </>
        )}
      </div>
    </div>
  );
}

function WhackABlob({ onFinish, best }: GameProps) {
  const [holes, setHoles] = useState<(Critter | null)[]>(() => Array(9).fill(null));
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Bop the green blobs. Leave the red grumps alone!' });
  const holesRef = useRef(holes);
  const scoreRef = useRef(0);
  const stats = useRef({ blobs: 0, grumps: 0 });
  const nextSpawn = useRef(performance.now() + 500);
  const idRef = useRef(0);
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const s = scoreRef.current;
    onFinish({
      score: s,
      display: `${s} points`,
      title: "Time's up",
      detail: `You bopped ${stats.current.blobs} blob${stats.current.blobs === 1 ? '' : 's'} and hit ${stats.current.grumps} grump${stats.current.grumps === 1 ? '' : 's'}.`,
    });
  });

  useInterval(
    () => {
      const now = performance.now();
      const progress = 1 - left / DURATION; // 0 → 1
      let changed = false;
      const next = holesRef.current.map((h) => {
        if (h && now >= h.until) {
          changed = true;
          return null;
        }
        return h;
      });
      if (now >= nextSpawn.current) {
        const empty = next.map((h, i) => (h ? -1 : i)).filter((i) => i >= 0);
        if (empty.length) {
          const upMs = 1150 - progress * 600; // how long it stays up
          const kind: Kind = chance(0.18 + progress * 0.14) ? 'grump' : 'blob';
          next[pick(empty)] = { id: ++idRef.current, kind, until: now + upMs * rand(0.85, 1.15), hit: false };
          changed = true;
        }
        nextSpawn.current = now + (850 - progress * 430) * rand(0.7, 1.2);
      }
      if (changed) {
        holesRef.current = next;
        setHoles(next);
      }
    },
    done.current ? null : 40,
  );

  const whack = (i: number) => {
    if (done.current) return;
    const c = holesRef.current[i];
    if (!c || c.hit) {
      setFb({ kind: 'info', text: 'Empty hole — wait for a blob.' });
      return;
    }
    const now = performance.now();
    if (c.kind === 'blob') {
      scoreRef.current += BLOB_POINTS;
      stats.current.blobs += 1;
      setFb({ kind: 'ok', text: `+${BLOB_POINTS}` });
    } else {
      scoreRef.current = Math.max(0, scoreRef.current - GRUMP_PENALTY);
      stats.current.grumps += 1;
      setFb({ kind: 'bad', text: `Ouch, a grump! −${GRUMP_PENALTY}` });
    }
    setScore(scoreRef.current);
    const next = holesRef.current.map((h, j) => (j === i && h ? { ...h, hit: true, until: now + 180 } : h));
    holesRef.current = next;
    setHoles(next);
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (Number.isInteger(n) && n >= 1 && n <= 9) whack(n - 1);
  });

  return (
    <Stack>
      <Hud
        items={[
          ['Score', score],
          ['Time', fmtTime(left)],
          ['Best', best ?? '—'],
        ]}
      />
      <TimeBar fraction={left / DURATION} />
      <div className="rq-holes">
        {holes.map((c, i) => (
          <button key={i} type="button" className="rq-unbutton rq-hole" onPointerDown={() => whack(i)} aria-label={`Hole ${i + 1}${c && !c.hit ? `: ${c.kind}` : ''}`}>
            {c && <CritterView key={c.id} c={c} />}
          </button>
        ))}
      </div>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: WhackABlob,
  scoreOrder: 'higher',
  content: {
    intro:
      'Whack-a-Blob is a fast tapping game played on a grid of nine holes. Round green blobs pop up for a moment and you bop them before they duck back down.\n\nMixed in with the blobs are spiky red grumps. Hitting one of those costs you points, so you have to look before you tap.',
    howTo: [
      'Watch the nine holes — blobs and grumps rise up at random.',
      'Tap or click a green blob to bop it.',
      'Leave the spiky red grumps alone; let them sink back down.',
      'Blobs appear more often and stay up for less time as the 45 seconds run out.',
      'On a keyboard, keys 1–9 match the holes, left to right, top row first.',
    ],
    scoring: `Each blob is worth ${BLOB_POINTS} points. Each grump you hit takes away ${GRUMP_PENALTY} points (the score never drops below zero). Blobs you miss cost nothing. Higher is better.`,
    why: 'The game asks for two things at once: speed to catch short appearances and a quick check of what actually popped up. The late, crowded phase is where careless tapping starts to hurt.',
    tips: [
      'Keep your eyes in the middle of the grid so you can see all nine holes at once.',
      'A missed blob costs nothing, but a grump costs more than a blob earns — when unsure, skip it.',
      'Grumps have pointed edges and angry eyebrows; blobs are smooth and green.',
      'In the last 15 seconds the windows are short, so tap as soon as you see green.',
    ],
    controls: 'Tap or click the holes. Keyboard: 1–9 (top-left is 1, bottom-right is 9).',
  },
});
