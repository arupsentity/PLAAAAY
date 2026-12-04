import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { rand, chance } from '../kit/rng';

const W = 360;
const H = 540;
const GY = 400; // ground surface (screen y)
const PX = 80; // runner screen x (centre)
const PW = 24;
const PHT = 32;
const GRAV = 1900;
const JUMP = 600;
const READY = 1;
const PX_PER_M = 30;

interface Seg {
  x0: number;
  x1: number;
}
interface Obs {
  x: number;
  w: number;
  h: number;
  spike: boolean;
}
interface State {
  dist: number; // world x of the screen's left edge
  speed: number;
  y: number; // feet
  vy: number;
  onGround: boolean;
  airJumps: number;
  holdT: number;
  segs: Seg[];
  obs: Obs[];
  genX: number;
  t: number;
  runT: number;
  over: boolean;
  endT: number;
}

const speedAt = (runT: number) => Math.min(480, 230 + runT * 5);

function extend(s: State) {
  while (s.genX < s.dist + W + 300) {
    const sp = speedAt(s.runT + 3);
    const len = rand(360, 760);
    const seg = { x0: s.genX, x1: s.genX + len };
    s.segs.push(seg);
    // Obstacles, spaced so there is always time to land and jump again
    let pos = seg.x0 + Math.max(170, sp * 0.8);
    while (pos < seg.x1 - Math.max(150, sp * 0.9)) {
      if (chance(0.6)) {
        const spike = chance(0.4);
        s.obs.push({ x: pos, w: spike ? 26 : rand(20, 34), h: spike ? 24 : rand(24, 48), spike });
      }
      pos += sp * rand(0.9, 1.5);
    }
    const gap = Math.max(50, sp * rand(0.28, 0.48));
    s.genX = seg.x1 + gap;
  }
  s.segs = s.segs.filter((g) => g.x1 > s.dist - 50);
  s.obs = s.obs.filter((o) => o.x + o.w > s.dist - 50);
}

function init(): State {
  const s: State = {
    dist: 0, speed: 230, y: GY, vy: 0, onGround: true, airJumps: 1, holdT: 0,
    segs: [{ x0: -200, x1: 900 }], obs: [], genX: 1000, t: 0, runT: 0, over: false, endT: 0,
  };
  s.obs.push({ x: 560, w: 26, h: 24, spike: true });
  extend(s);
  return s;
}

function DashJump({ onFinish, best }: GameProps) {
  const st = useRef<State>(init());
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const playing = s.t >= READY && !s.over;
    const metres = Math.floor(s.dist / PX_PER_M);

    if (playing) {
      s.runT += dt;
      s.speed = speedAt(s.runT);
      s.dist += s.speed * dt;
      extend(s);
      const wx = s.dist + PX; // runner world x
      const supported = s.segs.some((g) => wx + PW / 2 - 4 > g.x0 && wx - PW / 2 + 4 < g.x1);
      const jumpPressed = input.taps.length > 0 || input.pressed.has(' ') || input.pressed.has('ArrowUp') || input.pressed.has('w') || input.pressed.has('W');
      const held = input.down || input.keys.has(' ') || input.keys.has('ArrowUp') || input.keys.has('w') || input.keys.has('W');

      if (s.onGround && !supported) s.onGround = false;
      if (jumpPressed) {
        if (s.onGround) {
          s.vy = -JUMP;
          s.onGround = false;
          s.airJumps = 1;
          s.holdT = 0;
        } else if (s.airJumps > 0 && s.y <= GY + 2) {
          s.vy = -JUMP * 0.85;
          s.airJumps = 0;
          s.holdT = 0;
        }
      }
      if (!s.onGround) {
        s.holdT += dt;
        // Holding the button during the rise gives a higher jump
        const g = s.vy < 0 && held && s.holdT < 0.22 ? GRAV * 0.4 : GRAV;
        const prevY = s.y;
        s.vy += g * dt;
        s.y += s.vy * dt;
        if (s.vy >= 0 && prevY <= GY && s.y >= GY && supported) {
          s.y = GY;
          s.vy = 0;
          s.onGround = true;
          s.airJumps = 1;
        }
      }
      // Hitting the side of a ledge after falling into a gap
      if (s.y > GY + 6 && supported) s.over = true;
      if (s.y > H + 40) s.over = true;
      // Obstacles (slightly forgiving hitboxes)
      for (const o of s.obs) {
        const l = wx - PW / 2 + 3;
        const r = wx + PW / 2 - 3;
        const top = s.y - PHT + 3;
        const ox0 = o.x + (o.spike ? 6 : 2);
        const ox1 = o.x + o.w - (o.spike ? 6 : 2);
        const oTop = GY - o.h + (o.spike ? 6 : 0);
        if (r > ox0 && l < ox1 && s.y > oTop && top < GY) {
          s.over = true;
          break;
        }
      }
    }

    // Draw
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFE7C2');
    g.addColorStop(1, C.paper);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#F4D9B5';
    for (let i = -1; i < 4; i++) {
      const hx = i * 160 - ((s.dist * 0.25) % 160);
      ctx.beginPath();
      ctx.arc(hx + 80, GY + 40, 110, Math.PI, 0);
      ctx.fill();
    }
    for (const seg of s.segs) {
      const x0 = seg.x0 - s.dist;
      const x1 = seg.x1 - s.dist;
      if (x1 < 0 || x0 > W) continue;
      ctx.fillStyle = '#4B3F8C';
      ctx.fillRect(x0, GY, x1 - x0, H - GY);
      ctx.fillStyle = C.mint;
      ctx.fillRect(x0, GY, x1 - x0, 10);
    }
    for (const o of s.obs) {
      const x = o.x - s.dist;
      if (x > W || x + o.w < 0) continue;
      if (o.spike) {
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.moveTo(x, GY);
        ctx.lineTo(x + o.w / 2, GY - o.h);
        ctx.lineTo(x + o.w, GY);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = C.coral;
        roundRect(ctx, x, GY - o.h, o.w, o.h, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x + 4, GY - o.h + 4, o.w - 8, 4);
      }
    }
    // Runner
    const bob = s.onGround && playing ? Math.abs(Math.sin(s.runT * 16)) * 2 : 0;
    ctx.fillStyle = C.violet;
    roundRect(ctx, PX - PW / 2, s.y - PHT - bob, PW, PHT - 6, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(PX + 5, s.y - PHT + 9 - bob, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(PX + 6, s.y - PHT + 9 - bob, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    const leg = s.onGround ? Math.sin(s.runT * 16) * 5 : 3;
    ctx.beginPath();
    ctx.moveTo(PX - 4, s.y - 6);
    ctx.lineTo(PX - 4 - leg, s.y);
    ctx.moveTo(PX + 4, s.y - 6);
    ctx.lineTo(PX + 4 + leg, s.y);
    ctx.stroke();

    // HUD
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.ink;
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${metres} m`, 12, 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.muted;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(`Best ${best !== null ? `${best} m` : '—'}`, W - 12, 24);

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Tap or Space to jump — hold for higher', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      drawOverlay(ctx, 'Tripped up', `${metres} m`, Math.min(1, s.endT * 3));
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({ score: metres, display: `${metres} m`, title: 'Run over', detail: `You dashed ${metres} metres before coming a cropper.` });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Dash Jump track" />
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
  Component: DashJump,
  scoreOrder: 'higher',
  content: {
    intro:
      'Dash Jump is a side-scrolling runner. Your little runner sprints forward on its own over blocks, spikes and gaps in the ground, and all you control is the jump.\n\nThe pace builds steadily, so obstacles that felt generous at the start arrive much faster later on.',
    howTo: [
      'Tap the screen or press Space to jump.',
      'Keep holding for a higher, longer jump; let go early for a short hop.',
      'Tap again in mid-air for one extra jump — handy for rescuing a mistimed leap.',
      'Clear blocks, spikes and gaps. Hitting an obstacle or falling into a gap ends the run.',
    ],
    scoring: `Your score is the distance you cover in metres (${PX_PER_M} pixels of track per metre). Higher is better.`,
    why: 'The variable jump makes timing and judgement work together: you have to decide not just when to jump but how high. Rising speed constantly shrinks the reaction window, so good runs come from reading the track early.',
    tips: [
      'Short taps are best for low spikes — a full jump can carry you into the next obstacle.',
      'Save the mid-air jump for emergencies instead of using it every time.',
      'Watch the right-hand edge of the screen so you see hazards as early as possible.',
      'For wide gaps, jump from close to the edge and hold.',
    ],
    controls: 'Tap or click (hold for higher). Keyboard: Space, Up arrow or W.',
  },
});
