import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { rand, clamp } from '../kit/rng';

const W = 360;
const H = 540;
const TOP = 40; // HUD strip
const AI_Y = TOP + 24; // top edge of AI paddle
const P_Y = H - 36; // top edge of player paddle
const PADW = 72;
const PADH = 10;
const R = 7;
const WIN = 7;
const READY = 1;
const MAX_ANGLE = (55 * Math.PI) / 180;
const AI_SPEED = 230;
const AI_REACT = 0.16;

interface State {
  px: number;
  ax: number;
  lastIn: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  speed: number;
  serve: number; // countdown before serve
  serveDir: number;
  aiTarget: number;
  aiTimer: number;
  you: number;
  ai: number;
  rally: number;
  t: number;
  over: boolean;
  endT: number;
  msg: string;
}

/** Where will the ball cross y=targetY, bouncing off the side walls? */
function predictX(bx: number, by: number, vx: number, vy: number, targetY: number): number {
  if (vy === 0) return bx;
  const t = (targetY - by) / vy;
  if (t < 0) return bx;
  const span = W - 2 * R;
  let x = bx - R + vx * t;
  x = ((x % (2 * span)) + 2 * span) % (2 * span);
  if (x > span) x = 2 * span - x;
  return x + R;
}

function PaddleDuel({ onFinish, best }: GameProps) {
  const st = useRef<State>({
    px: W / 2, ax: W / 2, lastIn: W / 2, bx: W / 2, by: H / 2, vx: 0, vy: 0, speed: 290, serve: 0.6, serveDir: 1,
    aiTarget: W / 2, aiTimer: 0, you: 0, ai: 0, rally: 0, t: 0, over: false, endT: 0, msg: '',
  });
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const playing = s.t >= READY && !s.over;

    if (playing) {
      // Player paddle
      if (input.x !== s.lastIn) {
        s.px = input.x;
        s.lastIn = input.x;
      }
      const k = input.keys;
      s.px += ((k.has('ArrowRight') || k.has('d') || k.has('D') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') || k.has('A') ? 1 : 0)) * 440 * dt;
      s.px = clamp(s.px, PADW / 2, W - PADW / 2);

      // AI: re-reads the ball only every AI_REACT seconds, aims with some error, and has a top speed
      s.aiTimer -= dt;
      if (s.aiTimer <= 0) {
        s.aiTimer = AI_REACT;
        if (s.serve <= 0 && s.vy < 0) {
          const err = rand(-1, 1) * (14 + s.speed * 0.05);
          s.aiTarget = predictX(s.bx, s.by, s.vx, s.vy, AI_Y + PADH) + err;
        } else s.aiTarget = W / 2 + (s.bx - W / 2) * 0.3;
      }
      const d = s.aiTarget - s.ax;
      s.ax += clamp(d, -AI_SPEED * dt, AI_SPEED * dt);
      s.ax = clamp(s.ax, PADW / 2, W - PADW / 2);

      if (s.serve > 0) {
        s.serve -= dt;
        s.bx = W / 2;
        s.by = H / 2;
        if (s.serve <= 0) {
          const a = rand(-0.4, 0.4);
          s.speed = 290;
          s.vx = s.speed * Math.sin(a);
          s.vy = s.speed * Math.cos(a) * s.serveDir;
          s.rally = 0;
          s.msg = '';
        }
      } else {
        const steps = Math.max(1, Math.ceil((Math.hypot(s.vx, s.vy) * dt) / 3));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          s.bx += s.vx * h;
          s.by += s.vy * h;
          if (s.bx < R) {
            s.bx = R;
            s.vx = Math.abs(s.vx);
          } else if (s.bx > W - R) {
            s.bx = W - R;
            s.vx = -Math.abs(s.vx);
          }
          // Player paddle
          if (s.vy > 0 && s.by + R >= P_Y && s.by - R <= P_Y + PADH && Math.abs(s.bx - s.px) <= PADW / 2 + R) {
            const hit = clamp((s.bx - s.px) / (PADW / 2), -1, 1);
            s.speed = Math.min(580, s.speed + 18);
            s.vx = s.speed * Math.sin(hit * MAX_ANGLE);
            s.vy = -s.speed * Math.cos(hit * MAX_ANGLE);
            s.by = P_Y - R;
            s.rally++;
          }
          // AI paddle
          if (s.vy < 0 && s.by - R <= AI_Y + PADH && s.by + R >= AI_Y && Math.abs(s.bx - s.ax) <= PADW / 2 + R) {
            const hit = clamp((s.bx - s.ax) / (PADW / 2), -1, 1);
            s.speed = Math.min(580, s.speed + 18);
            s.vx = s.speed * Math.sin(hit * MAX_ANGLE);
            s.vy = s.speed * Math.cos(hit * MAX_ANGLE);
            s.by = AI_Y + PADH + R;
            s.rally++;
          }
          if (s.by < TOP - R || s.by > H + R) {
            const youScored = s.by < TOP;
            if (youScored) s.you++;
            else s.ai++;
            s.msg = youScored ? 'Your point' : 'Computer point';
            s.serve = 0.9;
            s.serveDir = youScored ? -1 : 1; // serve towards whoever conceded
            s.bx = W / 2;
            s.by = H / 2;
            s.vx = 0;
            s.vy = 0;
            if (s.you >= WIN || s.ai >= WIN) s.over = true;
            break;
          }
        }
      }
    }

    // Draw table
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1F6E8C';
    ctx.fillRect(0, TOP, W, H - TOP);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, TOP + 4, W - 8, H - TOP - 8);
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(4, (TOP + H) / 2);
    ctx.lineTo(W - 4, (TOP + H) / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = C.coral;
    roundRect(ctx, s.ax - PADW / 2, AI_Y, PADW, PADH, 5);
    ctx.fill();
    ctx.fillStyle = C.sun;
    roundRect(ctx, s.px - PADW / 2, P_Y, PADW, PADH, 5);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(s.bx, s.by, R, 0, Math.PI * 2);
    ctx.fill();

    // HUD
    ctx.textBaseline = 'middle';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.sun;
    ctx.fillText(`You ${s.you}`, 10, TOP / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.coral;
    ctx.fillText(`CPU ${s.ai}`, W - 10, TOP / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText(`First to ${WIN}  ·  Best ${best !== null ? (best > 0 ? `+${best}` : `${best}`) : '—'}`, W / 2, TOP / 2);
    if (playing && s.msg) {
      ctx.fillStyle = '#fff';
      ctx.font = '800 22px system-ui, sans-serif';
      ctx.fillText(s.msg, W / 2, H / 2 - 40);
    }

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Drag, move the mouse or use the arrows', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      const won = s.you > s.ai;
      drawOverlay(ctx, won ? 'You win!' : 'Computer wins', `${s.you} – ${s.ai}`, Math.min(1, s.endT * 3));
      if (s.endT > 1 && !done.current) {
        done.current = true;
        const diff = s.you - s.ai;
        onFinish({
          score: diff,
          display: `${diff > 0 ? '+' : ''}${diff} (${s.you}–${s.ai})`,
          title: won ? 'Match won' : 'Match lost',
          detail: won ? `You beat the computer ${s.you}–${s.ai}.` : `The computer took it ${s.ai}–${s.you}. Angled returns from the paddle edge are your best weapon.`,
        });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Paddle Duel table" />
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
  Component: PaddleDuel,
  scoreOrder: 'higher',
  content: {
    intro:
      'Paddle Duel is a quick table-tennis-style match against the computer. You defend the bottom edge with the yellow paddle; the computer guards the top.\n\nThe computer is good but not perfect: it reacts a fraction late, its aim wobbles, and it has a top speed. Fast, sharply angled shots are how you get past it.',
    howTo: [
      'Move your paddle by dragging on the table, moving the mouse, or holding the left and right arrow keys.',
      'Return the ball when it comes towards you; where it meets the paddle sets the angle.',
      'Get the ball past the computer\'s paddle to win a point.',
      'The first player to 7 points wins the match.',
    ],
    scoring: 'Your score is your points minus the computer\'s points at the end of the match, so a 7–3 win scores +4. Higher is better.',
    why: 'Each rally speeds the ball up, so long exchanges reward calm positioning. Learning to use the paddle edges turns defence into attack, because a steep angle forces the computer to cover the full width of the table.',
    tips: [
      'Hit with the outer third of the paddle to send the ball sharply towards the side walls.',
      'Return to the middle after each shot so you can reach both sides.',
      'Long rallies favour you: the faster the ball, the harder it is for the computer to catch up.',
      'Watch the ball\'s angle off the side wall rather than the ball itself.',
    ],
    controls: 'Drag on the table or move the mouse. Keyboard: left/right arrows or A/D.',
  },
});
