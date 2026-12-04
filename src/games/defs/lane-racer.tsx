import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { pick } from '../kit/rng';
import { CAR_H, PLAYER_H, LANE_SHIFT_S, makeRow, rowGap } from '../logic/lane-racer';

const W = 360;
const H = 540;
const ROAD_X = 30;
const LANE_W = 100;
const CAR_W = 54;
const PY = 410; // player car top
const READY = 1;
const PX_PER_M = 25;
const TRAFFIC = [C.sky, C.violet, C.sun, C.teal, C.pink, C.orange];
const laneX = (lane: number) => ROAD_X + LANE_W * lane + LANE_W / 2;

interface Car {
  lane: number;
  y: number;
  color: string;
}
interface State {
  lane: number;
  x: number;
  cars: Car[];
  nextRow: number;
  speed: number;
  dist: number;
  dash: number;
  runT: number;
  t: number;
  over: boolean;
  endT: number;
  swipe: { x: number; y: number } | null;
}

function LaneRacer({ onFinish, best }: GameProps) {
  const st = useRef<State>({ lane: 1, x: laneX(1), cars: [], nextRow: 120, speed: 280, dist: 0, dash: 0, runT: 0, t: 0, over: false, endT: 0, swipe: null });
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const playing = s.t >= READY && !s.over;
    const metres = Math.floor(s.dist / PX_PER_M);

    if (playing) {
      s.runT += dt;
      s.speed = Math.min(680, 280 + s.runT * 6);
      const move = s.speed * dt;
      s.dist += move;
      s.dash = (s.dash + move) % 60;

      // Steering: tap a half, keys, or swipe
      let steer = 0;
      for (const tp of input.taps) steer += tp.x < W / 2 ? -1 : 1;
      if (input.pressed.has('ArrowLeft') || input.pressed.has('a') || input.pressed.has('A')) steer--;
      if (input.pressed.has('ArrowRight') || input.pressed.has('d') || input.pressed.has('D')) steer++;
      s.lane = Math.max(0, Math.min(2, s.lane + Math.sign(steer)));
      const target = laneX(s.lane);
      const step = (LANE_W / LANE_SHIFT_S) * dt;
      s.x += Math.max(-step, Math.min(step, target - s.x));

      // Traffic rows: each blocks at most two lanes, and rows are spaced so a lane change always fits
      s.nextRow -= move;
      if (s.nextRow <= 0) {
        const blocked = makeRow(s.speed);
        blocked.forEach((b, lane) => b && s.cars.push({ lane, y: -CAR_H - 10, color: pick(TRAFFIC) }));
        s.nextRow = rowGap(s.speed);
      }
      for (const c of s.cars) {
        c.y += move;
        const cx = laneX(c.lane);
        if (Math.abs(cx - s.x) < CAR_W - 8 && c.y + CAR_H - 6 > PY && c.y + 6 < PY + PLAYER_H) s.over = true;
      }
      s.cars = s.cars.filter((c) => c.y < H + 20);
    }

    // Draw verge and road
    ctx.fillStyle = '#7CC24A';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#3A3566';
    ctx.fillRect(ROAD_X, 0, LANE_W * 3, H);
    ctx.fillStyle = '#fff';
    ctx.fillRect(ROAD_X + 3, 0, 3, H);
    ctx.fillRect(ROAD_X + LANE_W * 3 - 6, 0, 3, H);
    for (let l = 1; l < 3; l++) {
      const x = ROAD_X + LANE_W * l - 2;
      for (let y = -60 + s.dash; y < H; y += 60) ctx.fillRect(x, y, 4, 30);
    }
    for (const c of s.cars) drawCar(ctx, laneX(c.lane), c.y, c.color, false);
    drawCar(ctx, s.x, PY, C.coral, true);

    // HUD
    ctx.fillStyle = 'rgba(23,19,58,0.85)';
    roundRect(ctx, 8, 8, W - 16, 34, 10);
    ctx.fill();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${metres} m`, 18, 25);
    ctx.textAlign = 'right';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(`${Math.round(s.speed / 4)} km/h  ·  Best ${best !== null ? `${best} m` : '—'}`, W - 18, 25);

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Tap left or right half, or use the arrows', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      drawOverlay(ctx, 'Crash!', `${metres} m`, Math.min(1, s.endT * 3));
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({ score: metres, display: `${metres} m`, title: 'Race over', detail: `You covered ${metres} metres and reached ${Math.round(s.speed / 4)} km/h on the speedo.` });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Lane Racer road" />
    </Stack>
  );
}

function drawCar(ctx: CanvasRenderingContext2D, cx: number, y: number, color: string, player: boolean) {
  const x = cx - CAR_W / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  roundRect(ctx, x + 3, y + 4, CAR_W, CAR_H, 12);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y, CAR_W, CAR_H, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(23,19,58,0.75)';
  // windscreen faces up for the player, down for traffic (which you are overtaking)
  const front = player ? y + 18 : y + CAR_H - 34;
  const rear = player ? y + CAR_H - 22 : y + 10;
  roundRect(ctx, x + 8, front, CAR_W - 16, 16, 4);
  ctx.fill();
  roundRect(ctx, x + 10, rear, CAR_W - 20, 11, 3);
  ctx.fill();
  ctx.fillStyle = player ? C.sun : '#fff';
  const ly = player ? y + 3 : y + CAR_H - 6;
  ctx.fillRect(x + 6, ly, 10, 3);
  ctx.fillRect(x + CAR_W - 16, ly, 10, 3);
}

function drawOverlay(ctx: CanvasRenderingContext2D, title: string, sub: string, a: number) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a * 0.7;
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = a;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText(title, W / 2, H / 2 - 16);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(sub, W / 2, H / 2 + 20);
  ctx.restore();
}

export default defineGame({
  Component: LaneRacer,
  scoreOrder: 'higher',
  content: {
    intro:
      'Lane Racer is a top-down driving game on a three-lane road. Your red car keeps accelerating, and slower traffic fills the lanes ahead in rows of one or two cars.\n\nThere is always at least one open lane in every row, with enough room to switch into it — but as the speed climbs, you get less and less time to spot it.',
    howTo: [
      'Tap the left half of the road to move one lane left, or the right half to move one lane right.',
      'On a keyboard, use the left and right arrow keys (or A and D).',
      'Weave through the gaps in each row of traffic.',
      'One collision ends the race.',
    ],
    scoring: `Your score is the distance driven in metres (${PX_PER_M} pixels of road per metre). Higher is better.`,
    why: 'Lane Racer is about looking ahead. Reacting to the row in front of you works at low speed, but later you need to read the next row as well so you are already in the right lane when it arrives.',
    tips: [
      'Watch the top of the screen, not your own car.',
      'The middle lane gives you the most options — return to it when you can.',
      'Two taps in quick succession move you across two lanes.',
      'When a row has only one gap, commit to it early rather than at the last moment.',
    ],
    controls: 'Tap the left or right half of the road. Keyboard: left/right arrows or A/D.',
  },
});
