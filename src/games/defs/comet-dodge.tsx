import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, type CanvasInput } from '../kit/CanvasStage';
import { rand, clamp, chance } from '../kit/rng';

const W = 360;
const H = 540;
const TOP = 40;
const SHIP_R = 11;
const READY = 1;
const STAR_PTS = 25;

interface Comet {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
}
interface Star {
  x: number;
  y: number;
  vy: number;
  spin: number;
}
interface State {
  sx: number;
  sy: number;
  drag: { px: number; py: number; sx: number; sy: number } | null;
  comets: Comet[];
  stars: Star[];
  bg: { x: number; y: number; s: number }[];
  lives: number;
  inv: number;
  time: number;
  starsGot: number;
  spawn: number;
  starSpawn: number;
  t: number;
  over: boolean;
  endT: number;
}

const scoreOf = (s: State) => Math.floor(s.time) * 10 + s.starsGot * STAR_PTS;

function init(): State {
  return {
    sx: W / 2, sy: H - 80, drag: null, comets: [], stars: [],
    bg: Array.from({ length: 40 }, () => ({ x: rand(0, W), y: rand(0, H), s: rand(0.5, 1.8) })),
    lives: 3, inv: 0, time: 0, starsGot: 0, spawn: 0.6, starSpawn: 1.5, t: 0, over: false, endT: 0,
  };
}

function CometDodge({ onFinish, best }: GameProps) {
  const st = useRef<State>(init());
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const playing = s.t >= READY && !s.over;

    // Starfield drifts regardless
    for (const b of s.bg) {
      b.y += b.s * 30 * dt;
      if (b.y > H) {
        b.y = 0;
        b.x = rand(0, W);
      }
    }

    if (playing) {
      s.time += dt;
      // Relative drag: the ship moves with your finger, offset so it stays visible
      if (input.taps.length) s.drag = { px: input.taps[0].x, py: input.taps[0].y, sx: s.sx, sy: s.sy };
      if (input.down && s.drag) {
        s.sx = s.drag.sx + (input.x - s.drag.px);
        s.sy = s.drag.sy + (input.y - s.drag.py);
      }
      if (!input.down) s.drag = null;
      const k = input.keys;
      const dx = (k.has('ArrowRight') || k.has('d') || k.has('D') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') || k.has('A') ? 1 : 0);
      const dy = (k.has('ArrowDown') || k.has('s') || k.has('S') ? 1 : 0) - (k.has('ArrowUp') || k.has('w') || k.has('W') ? 1 : 0);
      s.sx += dx * 270 * dt;
      s.sy += dy * 270 * dt;
      s.sx = clamp(s.sx, SHIP_R + 2, W - SHIP_R - 2);
      s.sy = clamp(s.sy, TOP + 60, H - SHIP_R - 6);

      // Spawning ramps with survival time
      s.spawn -= dt;
      if (s.spawn <= 0) {
        s.spawn = Math.max(0.2, 0.75 - s.time * 0.009) * rand(0.7, 1.3);
        const r = rand(9, chance(0.2) ? 34 : 22);
        s.comets.push({ x: rand(r, W - r), y: -r - 10, r, vx: rand(-30, 30), vy: Math.min(420, 120 + s.time * 3) + rand(0, 90) - r });
      }
      s.starSpawn -= dt;
      if (s.starSpawn <= 0) {
        s.starSpawn = rand(1.6, 2.8);
        s.stars.push({ x: rand(20, W - 20), y: -12, vy: rand(90, 130), spin: 0 });
      }

      for (const c of s.comets) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (s.inv <= 0 && (c.x - s.sx) ** 2 + (c.y - s.sy) ** 2 < (c.r + SHIP_R - 3) ** 2) {
          s.lives--;
          s.inv = 1.6;
          c.y = H + 100; // remove it
          if (s.lives <= 0) s.over = true;
        }
      }
      s.comets = s.comets.filter((c) => c.y < H + c.r + 20 && c.x > -60 && c.x < W + 60);
      for (const p of s.stars) {
        p.y += p.vy * dt;
        p.spin += dt * 2;
        if ((p.x - s.sx) ** 2 + (p.y - s.sy) ** 2 < (SHIP_R + 12) ** 2) {
          s.starsGot++;
          p.y = H + 100;
        }
      }
      s.stars = s.stars.filter((p) => p.y < H + 20);
      if (s.inv > 0) s.inv -= dt;
    }

    // Draw
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (const b of s.bg) ctx.fillRect(b.x, b.y, b.s, b.s);

    for (const p of s.stars) drawStar(ctx, p.x, p.y, 11, p.spin);
    for (const c of s.comets) {
      // tail
      const g = ctx.createLinearGradient(c.x, c.y, c.x - c.vx * 0.25, c.y - c.vy * 0.25);
      g.addColorStop(0, 'rgba(255,138,43,0.55)');
      g.addColorStop(1, 'rgba(255,138,43,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(c.x - c.r * 0.9, c.y);
      ctx.lineTo(c.x + c.r * 0.9, c.y);
      ctx.lineTo(c.x - c.vx * 0.25, c.y - c.vy * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.coral;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(23,19,58,0.25)';
      ctx.beginPath();
      ctx.arc(c.x - c.r * 0.3, c.y + c.r * 0.2, c.r * 0.28, 0, Math.PI * 2);
      ctx.arc(c.x + c.r * 0.35, c.y - c.r * 0.25, c.r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ship (blinks while invulnerable)
    if (s.inv <= 0 || Math.floor(s.inv * 10) % 2 === 0) {
      ctx.fillStyle = C.sky;
      ctx.beginPath();
      ctx.moveTo(s.sx, s.sy - 16);
      ctx.lineTo(s.sx + 13, s.sy + 12);
      ctx.lineTo(s.sx, s.sy + 6);
      ctx.lineTo(s.sx - 13, s.sy + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.mint;
      ctx.beginPath();
      ctx.arc(s.sx, s.sy - 2, 4, 0, Math.PI * 2);
      ctx.fill();
      if (playing) {
        ctx.fillStyle = C.sun;
        ctx.beginPath();
        ctx.moveTo(s.sx - 5, s.sy + 9);
        ctx.lineTo(s.sx + 5, s.sy + 9);
        ctx.lineTo(s.sx, s.sy + 16 + Math.random() * 6);
        ctx.closePath();
        ctx.fill();
      }
    }

    // HUD
    ctx.fillStyle = 'rgba(23,19,58,0.85)';
    ctx.fillRect(0, 0, W, TOP);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`${scoreOf(s)}`, 10, TOP / 2);
    ctx.textAlign = 'center';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(`${Math.floor(s.time)} s  ·  Best ${best ?? '—'}`, W / 2, TOP / 2);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < s.lives ? C.sky : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      const x = W - 16 - i * 20;
      ctx.moveTo(x, TOP / 2 - 7);
      ctx.lineTo(x + 6, TOP / 2 + 6);
      ctx.lineTo(x - 6, TOP / 2 + 6);
      ctx.closePath();
      ctx.fill();
    }

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Drag or use the arrow keys', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      const score = scoreOf(s);
      drawOverlay(ctx, 'Hull breached', `${score} points`, Math.min(1, s.endT * 3));
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({
          score,
          display: `${score} points`,
          title: 'Game over',
          detail: `You survived ${Math.floor(s.time)} seconds and collected ${s.starsGot} ${s.starsGot === 1 ? 'star' : 'stars'}.`,
        });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Comet Dodge space field" />
    </Stack>
  );
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  ctx.fillStyle = C.sun;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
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
  Component: CometDodge,
  scoreOrder: 'higher',
  content: {
    intro:
      'Comet Dodge drops you into a meteor shower with a small ship and three hull points. Comets of every size rain down from the top, faster and thicker the longer you last.\n\nGolden stars drift through the field too; fly into them for bonus points if you can do it safely.',
    howTo: [
      'Drag anywhere on the screen — the ship moves with your finger, so it stays visible above it.',
      'On a keyboard, steer in all four directions with the arrow keys or WASD.',
      'Dodge the falling comets. Each hit costs one hull point and gives a moment of protection.',
      'Collect gold stars for extra points. The run ends after the third hit.',
    ],
    scoring: `Your score is whole seconds survived multiplied by 10, plus ${STAR_PTS} points for every star collected. Higher is better.`,
    why: 'Because you can move freely in two dimensions, the game is about reading space: spotting the gaps that will still be open half a second from now. Stars tempt you into risky lines, so there is a constant trade-off between greed and safety.',
    tips: [
      'Stay in the lower middle of the field; it gives you room to slip either way.',
      'Big comets are slower, small ones are quicker — watch the small ones.',
      'Move in short, deliberate nudges rather than big sweeps.',
      'Only chase a star if the path back to open space is clear.',
      'After a hit the ship blinks — use that grace period to reposition.',
    ],
    controls: 'Drag on the canvas. Keyboard: arrow keys or WASD.',
  },
});
