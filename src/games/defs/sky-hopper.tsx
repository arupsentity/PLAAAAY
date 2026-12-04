import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { rand, clamp } from '../kit/rng';

const W = 360;
const H = 540;
const GROUND = H - 30;
const PX = 100;
const PR = 11;
const COL_W = 64;
const SPACING = 210;
const GRAVITY = 1150;
const FLAP = -340;
const READY = 1;

interface Col {
  x: number;
  gapY: number;
  gap: number;
  passed: boolean;
}
interface State {
  y: number;
  vy: number;
  cols: Col[];
  passed: number;
  t: number;
  started: boolean;
  over: boolean;
  endT: number;
  drift: number;
}

const gapFor = (passed: number) => Math.max(120, 178 - passed * 2.5);
const speedFor = (passed: number) => Math.min(205, 135 + passed * 2);

function newCol(x: number, passed: number): Col {
  const gap = gapFor(passed);
  return { x, gap, gapY: rand(70 + gap / 2, GROUND - 40 - gap / 2), passed: false };
}

function circleRect(cx: number, cy: number, r: number, x: number, y: number, w: number, h: number) {
  const nx = clamp(cx, x, x + w);
  const ny = clamp(cy, y, y + h);
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}

function SkyHopper({ onFinish, best }: GameProps) {
  const st = useRef<State>({ y: H / 2 - 20, vy: 0, cols: [newCol(W + 60, 0)], passed: 0, t: 0, started: false, over: false, endT: 0, drift: 0 });
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const flap = input.taps.length > 0 || input.pressed.has(' ') || input.pressed.has('ArrowUp') || input.pressed.has('w') || input.pressed.has('W');

    if (!s.over) {
      if (!s.started) {
        s.y = H / 2 - 20 + Math.sin(s.t * 4) * 6;
        if (s.t >= READY && flap) {
          s.started = true;
          s.vy = FLAP;
        }
      } else {
        if (flap) s.vy = FLAP;
        s.vy = Math.min(560, s.vy + GRAVITY * dt);
        s.y += s.vy * dt;
        if (s.y < PR) {
          s.y = PR;
          s.vy = 0;
        }
        const sp = speedFor(s.passed);
        s.drift += sp * dt;
        for (const c of s.cols) {
          c.x -= sp * dt;
          if (!c.passed && c.x + COL_W < PX - PR) {
            c.passed = true;
            s.passed++;
          }
          const top = c.gapY - c.gap / 2;
          const bot = c.gapY + c.gap / 2;
          if (circleRect(PX, s.y, PR - 1, c.x, -10, COL_W, top + 10) || circleRect(PX, s.y, PR - 1, c.x, bot, COL_W, GROUND - bot)) s.over = true;
        }
        if (s.cols.length && s.cols[0].x < -COL_W - 20) s.cols.shift();
        const last = s.cols[s.cols.length - 1];
        if (!last || last.x < W - SPACING) s.cols.push(newCol((last ? last.x : W) + SPACING, s.passed));
        if (s.y + PR >= GROUND) {
          s.y = GROUND - PR;
          s.over = true;
        }
      }
    }

    // Draw sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#BFE2FF');
    g.addColorStop(1, C.paper);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // distant hills
    ctx.fillStyle = '#E3F2E0';
    for (let i = -1; i < 5; i++) {
      const hx = i * 120 - ((s.drift * 0.2) % 120);
      ctx.beginPath();
      ctx.arc(hx + 60, GROUND + 30, 90, Math.PI, 0);
      ctx.fill();
    }
    // cloud columns
    for (const c of s.cols) {
      const top = c.gapY - c.gap / 2;
      const bot = c.gapY + c.gap / 2;
      drawCloudColumn(ctx, c.x, -20, top + 20, true);
      drawCloudColumn(ctx, c.x, bot, GROUND - bot + 10, false);
    }
    // ground
    ctx.fillStyle = C.mint;
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = C.ok;
    for (let i = 0; i < 14; i++) {
      const gx = i * 30 - (s.drift % 30);
      ctx.fillRect(gx, GROUND, 14, 4);
    }

    // paper plane
    ctx.save();
    ctx.translate(PX, s.y);
    ctx.rotate(clamp(s.vy / 700, -0.5, 0.9));
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-14, -11);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-14, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.violet;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-12, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // HUD
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.ink;
    ctx.font = '800 40px system-ui, sans-serif';
    ctx.fillText(`${s.passed}`, W / 2, 50);
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillStyle = C.muted;
    ctx.textAlign = 'right';
    ctx.fillText(`Best ${best ?? '—'}`, W - 10, 18);
    if (!s.started && s.t >= READY && !s.over) {
      ctx.textAlign = 'center';
      ctx.fillStyle = C.ink;
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.fillText('Tap or press Space to fly', W / 2, H / 2 + 50);
    }

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Tap or press Space to flap', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      drawOverlay(ctx, 'Bump!', `${s.passed} columns passed`, Math.min(1, s.endT * 3));
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({
          score: s.passed,
          display: `${s.passed} ${s.passed === 1 ? 'column' : 'columns'}`,
          title: 'Grounded',
          detail: s.passed ? `You glided through ${s.passed} cloud ${s.passed === 1 ? 'gap' : 'gaps'}.` : 'The first gap is the hardest — try short, regular taps.',
        });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Sky Hopper sky" />
    </Stack>
  );
}

function drawCloudColumn(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, capBottom: boolean) {
  if (h <= 0) return;
  ctx.fillStyle = '#fff';
  roundRect(ctx, x, y, COL_W, h, 14);
  ctx.fill();
  // puffy edge at the gap
  const ey = capBottom ? y + h : y;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 12 + i * 20, ey, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#D7E9F8';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 6, y + 6, COL_W - 12, Math.max(0, h - 12), 10);
  ctx.stroke();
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
  Component: SkyHopper,
  scoreOrder: 'higher',
  content: {
    intro:
      'Sky Hopper puts you in charge of a little paper plane drifting past columns of cloud. Gravity is always pulling it down; each tap gives it a short lift.\n\nSlip through the gaps between the clouds without brushing them or touching the grass. The gaps get a touch narrower and the wind a touch quicker as you go.',
    howTo: [
      'After "Get ready", tap the sky or press Space to take off.',
      'Each tap gives the plane a small upward hop; between taps it falls.',
      'Fly through the open gap in every cloud column.',
      'Touching a cloud or the ground ends the flight.',
    ],
    scoring: 'You score one point for each cloud column you pass. Higher is better.',
    why: 'The challenge is rhythm rather than speed: you have to judge how far one hop carries the plane and time the next one before it sinks too low. Small, steady corrections beat big panicked ones.',
    tips: [
      'Aim to stay level with the middle of the next gap rather than the one you are in.',
      'Tap a little earlier than feels necessary — the plane needs a moment to stop falling.',
      'Avoid flying near the top of the screen; it leaves you too little room to drop into low gaps.',
      'Short, evenly spaced taps keep the height stable.',
    ],
    controls: 'Tap or click anywhere on the sky. Keyboard: Space, Up arrow or W.',
  },
});
