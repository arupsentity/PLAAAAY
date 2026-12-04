import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { clamp } from '../kit/rng';

const W = 360;
const H = 540;
const TOP = 44;
const PY = 494;
const PH = 12;
const R = 6;
const READY = 1;
const MAX_ANGLE = (60 * Math.PI) / 180;
const ROW_COLORS = [C.coral, C.orange, C.sun, C.lime, C.mint, C.teal, C.sky, C.violet];

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  max: number;
  color: string;
}
interface State {
  px: number;
  lastIn: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  speed: number;
  stuck: boolean;
  stuckT: number;
  bricks: Brick[];
  lives: number;
  score: number;
  level: number;
  t: number;
  over: boolean;
  endT: number;
  msg: string;
  msgT: number;
}

const paddleW = (level: number) => Math.max(56, 80 - (level - 1) * 4);
const baseSpeed = (level: number) => Math.min(430, 290 + (level - 1) * 25);

function makeLevel(level: number): Brick[] {
  const rows = Math.min(4 + level, 8);
  const cols = 7;
  const gap = 4;
  const bw = (W - 20 - gap * (cols - 1)) / cols;
  const bh = 16;
  const tough = Math.min(0.1 + level * 0.08, 0.55);
  const out: Brick[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const hp = r < rows - 1 && Math.random() < tough ? 2 : 1;
      out.push({ x: 10 + c * (bw + gap), y: TOP + 30 + r * (bh + gap), w: bw, h: bh, hp, max: hp, color: ROW_COLORS[r % ROW_COLORS.length] });
    }
  return out;
}

function init(): State {
  return {
    px: W / 2, lastIn: W / 2, bx: W / 2, by: PY - R - 1, vx: 0, vy: 0, speed: baseSpeed(1), stuck: true, stuckT: 0,
    bricks: makeLevel(1), lives: 3, score: 0, level: 1, t: 0, over: false, endT: 0, msg: '', msgT: 0,
  };
}

function BrickBreaker({ onFinish, best }: GameProps) {
  const st = useRef<State>(init());
  const done = useRef(false);

  const launch = (s: State) => {
    const a = (Math.random() * 0.6 - 0.3);
    s.vx = s.speed * Math.sin(a);
    s.vy = -s.speed * Math.cos(a);
    s.stuck = false;
  };

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const pw = paddleW(s.level);
    const playing = s.t >= READY && !s.over;

    if (playing) {
      // Paddle: pointer (mouse move or drag) or keys
      if (input.x !== s.lastIn) {
        s.px = input.x;
        s.lastIn = input.x;
      }
      const k = input.keys;
      const dir = (k.has('ArrowRight') || k.has('d') || k.has('D') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') || k.has('A') ? 1 : 0);
      s.px += dir * 480 * dt;
      s.px = clamp(s.px, pw / 2, W - pw / 2);

      if (s.stuck) {
        s.bx = s.px;
        s.by = PY - R - 1;
        s.stuckT += dt;
        if (input.taps.length || input.pressed.has(' ') || input.pressed.has('ArrowUp') || s.stuckT > 2.5) launch(s);
      } else {
        // Substepped movement: never more than 3px per step, so no tunnelling.
        const steps = Math.max(1, Math.ceil((Math.hypot(s.vx, s.vy) * dt) / 3));
        const h = dt / steps;
        for (let i = 0; i < steps && !s.stuck && !s.over; i++) {
          const ox = s.bx;
          const oy = s.by;
          s.bx += s.vx * h;
          s.by += s.vy * h;
          if (s.bx < R) {
            s.bx = R;
            s.vx = Math.abs(s.vx);
          } else if (s.bx > W - R) {
            s.bx = W - R;
            s.vx = -Math.abs(s.vx);
          }
          if (s.by < TOP + R) {
            s.by = TOP + R;
            s.vy = Math.abs(s.vy);
          }
          // Paddle: angle depends on where the ball lands on it
          if (s.vy > 0 && s.by + R >= PY && s.by - R <= PY + PH && Math.abs(s.bx - s.px) <= pw / 2 + R) {
            const hit = clamp((s.bx - s.px) / (pw / 2), -1, 1);
            s.speed = Math.min(baseSpeed(s.level) + 160, s.speed + 3);
            const a = hit * MAX_ANGLE;
            s.vx = s.speed * Math.sin(a);
            s.vy = -s.speed * Math.cos(a);
            s.by = PY - R;
          }
          // Bricks: at most one per substep
          for (let j = 0; j < s.bricks.length; j++) {
            const b = s.bricks[j];
            const cx = clamp(s.bx, b.x, b.x + b.w);
            const cy = clamp(s.by, b.y, b.y + b.h);
            if ((s.bx - cx) ** 2 + (s.by - cy) ** 2 > R * R) continue;
            const wasOutsideX = ox + R <= b.x || ox - R >= b.x + b.w;
            if (wasOutsideX) {
              s.vx = -s.vx;
              s.bx = ox;
            } else {
              s.vy = -s.vy;
              s.by = oy;
            }
            b.hp--;
            s.score += 10;
            if (b.hp <= 0) s.bricks.splice(j, 1);
            break;
          }
          if (s.by - R > H) {
            s.lives--;
            if (s.lives <= 0) s.over = true;
            else {
              s.stuck = true;
              s.stuckT = 0;
              s.speed = baseSpeed(s.level);
              s.msg = 'Ball lost';
              s.msgT = 1.2;
            }
          }
        }
        if (s.bricks.length === 0) {
          s.score += 50 * s.level;
          s.level++;
          s.bricks = makeLevel(s.level);
          s.stuck = true;
          s.stuckT = 0;
          s.speed = baseSpeed(s.level);
          s.msg = `Level ${s.level}`;
          s.msgT = 1.5;
        }
      }
    }

    // Draw
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#211C4D';
    ctx.fillRect(0, TOP, W, H - TOP);
    for (const b of s.bricks) {
      ctx.fillStyle = b.color;
      roundRect(ctx, b.x, b.y, b.w, b.h, 4);
      ctx.fill();
      if (b.max === 2) {
        ctx.strokeStyle = b.hp === 2 ? '#fff' : 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 2;
        roundRect(ctx, b.x + 3, b.y + 3, b.w - 6, b.h - 6, 3);
        ctx.stroke();
      }
    }
    ctx.fillStyle = C.paper;
    roundRect(ctx, s.px - pw / 2, PY, pw, PH, 6);
    ctx.fill();
    ctx.fillStyle = C.sun;
    ctx.beginPath();
    ctx.arc(s.bx, s.by, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.textBaseline = 'middle';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.fillText(`${s.score}`, 10, TOP / 2);
    ctx.textAlign = 'center';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(`Level ${s.level}  ·  Best ${best ?? '—'}`, W / 2, TOP / 2);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < s.lives ? C.coral : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(W - 16 - i * 18, TOP / 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (s.msgT > 0 && !s.over) {
      s.msgT -= dt;
      ctx.fillStyle = '#fff';
      ctx.font = '800 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.msg, W / 2, 380);
    }
    if (playing && s.stuck && s.msgT <= 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tap or press Space to launch', W / 2, 420);
    }

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Drag, move the mouse or use the arrows', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      drawOverlay(ctx, 'Out of balls', `${s.score} points`, Math.min(1, s.endT * 3));
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({ score: s.score, display: `${s.score} points`, title: 'Game over', detail: `You reached level ${s.level} before losing your last ball.` });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Brick Breaker playfield" />
    </Stack>
  );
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
  Component: BrickBreaker,
  scoreOrder: 'higher',
  content: {
    intro:
      'Brick Breaker is a paddle-and-ball game: keep the ball bouncing and chip away at a wall of coloured bricks until the screen is clear.\n\nBricks with a white outline need two hits. Clear a wall and the next level arrives with more rows, tougher bricks, a faster ball and a slightly narrower paddle.',
    howTo: [
      'Move the paddle by dragging on the playfield, moving the mouse, or holding the left and right arrow keys.',
      'Tap or press Space to launch the ball (it launches by itself after a couple of seconds).',
      'Return the ball with the paddle — where it lands on the paddle decides the bounce angle.',
      'Break every brick to move up a level. You have three balls in total.',
    ],
    scoring: 'Each hit on a brick scores 10 points, and clearing a level adds a bonus of 50 times the level number. Higher is better.',
    why: 'The angle control turns a reflex game into an aiming game: hitting the ball with the edge of the paddle sends it sharply sideways, which lets you tunnel behind a wall of bricks. Balancing safe returns against deliberate angles is the whole skill.',
    tips: [
      'Catch the ball near the middle of the paddle when you just want to stay alive; use the ends to aim.',
      'Try to break a hole at one side of the wall — a ball trapped above the bricks clears them quickly.',
      'The ball speeds up slightly with every paddle hit, so be ready for long rallies to get tense.',
      'Track the ball, not the paddle; your hand will follow.',
    ],
    controls: 'Drag on the playfield or move the mouse. Keyboard: left/right arrows or A/D, Space to launch.',
  },
});
