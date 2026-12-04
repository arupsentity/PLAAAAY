import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { randInt } from '../kit/rng';
import '../styles/reaction-quick.css';

const W = 320;
const H = 480;
const LANES = 4;
const LW = W / LANES;
const RH = 120;
const BASE_SPEED = 220; // px per second
const SPEED_PER_TILE = 7;
const MAX_SPEED = 760;
const LANE_KEYS: Record<string, number> = { d: 0, f: 1, j: 2, k: 3, '1': 0, '2': 1, '3': 2, '4': 3 };

interface Row {
  y: number; // top edge
  lane: number;
  tapped: boolean;
}
interface Fail {
  lane: number;
  row: Row;
  missed: boolean;
}

function laneFor(prev: number | undefined): number {
  let l = randInt(0, LANES - 1);
  if (prev !== undefined && l === prev && Math.random() < 0.5) l = (l + randInt(1, LANES - 1)) % LANES;
  return l;
}

function initialRows(): Row[] {
  const rows: Row[] = [];
  let prev: number | undefined;
  for (let k = 0; k < 5; k++) {
    prev = laneFor(prev);
    rows.unshift({ y: H - RH * (k + 1), lane: prev, tapped: false });
  }
  return rows; // rows[0] is the top-most
}

function TileDash({ onFinish, best }: GameProps) {
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'ready' | 'play' | 'over'>('ready');
  const g = useRef({ rows: initialRows(), started: false, speed: BASE_SPEED, score: 0, fail: null as Fail | null, overT: 0, done: false });

  const end = (fail: Fail) => {
    const s = g.current;
    if (s.fail) return;
    s.fail = fail;
    setStatus('over');
  };

  const tapAt = (lane: number, row: Row | undefined) => {
    const s = g.current;
    if (!row) return;
    if (lane === row.lane) {
      if (row.tapped) return;
      row.tapped = true;
      s.score += 1;
      s.started = true;
      s.speed = Math.min(MAX_SPEED, BASE_SPEED + s.score * SPEED_PER_TILE);
      setScore(s.score);
      setStatus('play');
    } else if (s.started) {
      end({ lane, row, missed: false });
    }
  };

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = g.current;
    if (!s.fail) {
      for (const t of input.taps) {
        const lane = Math.max(0, Math.min(LANES - 1, Math.floor(t.x / LW)));
        tapAt(lane, s.rows.find((r) => t.y >= r.y && t.y < r.y + RH));
        if (s.fail) break;
      }
      for (const k of input.pressed) {
        const lane = LANE_KEYS[k.toLowerCase()];
        if (lane === undefined || s.fail) continue;
        // Keyboard targets the lowest row that still has an untapped tile.
        let low: Row | undefined;
        for (const r of s.rows) if (!r.tapped && r.y + RH > 0 && (!low || r.y > low.y)) low = r;
        tapAt(lane, low);
      }
      if (s.started && !s.fail) {
        for (const r of s.rows) r.y += s.speed * dt;
        const missed = s.rows.find((r) => !r.tapped && r.y > H - RH * 0.25);
        if (missed) end({ lane: missed.lane, row: missed, missed: true });
        while (s.rows[0].y > -RH) s.rows.unshift({ y: s.rows[0].y - RH, lane: laneFor(s.rows[0].lane), tapped: false });
        s.rows = s.rows.filter((r) => r.y < H);
      }
    } else if (!s.done) {
      s.overT += dt;
      if (s.overT > 1.1) {
        s.done = true;
        const n = s.score;
        onFinish({
          score: n,
          display: `${n} tile${n === 1 ? '' : 's'}`,
          title: s.fail.missed ? 'A tile got away' : 'Wrong cell',
          detail: `You cleared ${n} dark tile${n === 1 ? '' : 's'}, reaching ${Math.round(s.speed)} pixels per second.`,
        });
      }
    }

    // ---- draw ----
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    for (let i = 1; i < LANES; i++) {
      ctx.beginPath();
      ctx.moveTo(i * LW, 0);
      ctx.lineTo(i * LW, H);
      ctx.stroke();
    }
    for (const r of s.rows) {
      const failHere = s.fail && s.fail.row === r;
      ctx.fillStyle = failHere && s.fail?.missed ? C.bad : r.tapped ? '#d9d4e6' : C.ink;
      roundRect(ctx, r.lane * LW + 3, r.y + 3, LW - 6, RH - 6, 10);
      ctx.fill();
      if (failHere && s.fail && !s.fail.missed) {
        ctx.fillStyle = C.bad;
        roundRect(ctx, s.fail.lane * LW + 3, r.y + 3, LW - 6, RH - 6, 10);
        ctx.fill();
      }
    }
    if (!s.started) {
      const bottom = s.rows[s.rows.length - 1];
      ctx.fillStyle = '#fff';
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('START', bottom.lane * LW + LW / 2, bottom.y + RH / 2);
    }
  };

  return (
    <Stack>
      <Hud
        items={[
          ['Tiles', score],
          ['Best', best ?? '—'],
        ]}
      />
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Four lanes of falling tiles" maxVh={0.62} />
      <Feedback kind={status === 'over' ? 'bad' : 'info'}>
        {status === 'ready' ? 'Tap the dark tile marked START to begin.' : status === 'play' ? 'Tap every dark tile. Never touch white.' : g.current.fail?.missed ? 'Missed a tile!' : 'That cell was empty!'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: TileDash,
  scoreOrder: 'higher',
  content: {
    intro:
      'Tile Dash is a lane-tapping game. Rows of tiles stream down four lanes, and each row has exactly one dark tile that you must tap before it slides off the bottom.\n\nTap a white cell or let a dark tile escape and the run is over. The stream gets faster with every tile you clear.',
    howTo: [
      'Tap the dark tile marked START to set the tiles moving.',
      'Tap each dark tile as it comes down — any order works, but lower tiles are more urgent.',
      'Never tap a white cell in a row.',
      'Do not let any dark tile reach the bottom untapped.',
      'On a keyboard, D F J K (or 1–4) tap the lowest untouched tile in that lane.',
    ],
    scoring: 'You score one point for every dark tile you tap. The run ends on your first mistake. Higher is better.',
    why: 'The stream speeds up steadily, so the game shifts from easy reading to pure rhythm and anticipation. Keeping your eyes slightly ahead of your fingers is the key skill.',
    tips: [
      'Look one or two rows above the tile you are tapping so you already know where to go next.',
      'Use two thumbs on a phone — one for the left two lanes, one for the right two.',
      'Tap the centre of each tile; edges near the row border are easy to miss.',
      'When it gets fast, keep a steady rhythm rather than chasing individual tiles.',
    ],
    controls: 'Tap or click the dark tiles. Keyboard: D F J K or 1 2 3 4 for the four lanes.',
  },
});
