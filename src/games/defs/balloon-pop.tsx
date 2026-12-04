import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { rand, chance, pick } from '../kit/rng';

const W = 360;
const H = 540;
const TOP = 40;
const READY = 1;
const LIVES = 3;
const MAX_ESCAPES = 5;
const COLOURS = [C.coral, C.sky, C.sun, C.mint, C.violet, C.pink, C.orange];

interface Balloon {
  x: number;
  y: number;
  r: number;
  vy: number;
  thorn: boolean;
  colour: string;
  phase: number;
}
interface Burst {
  x: number;
  y: number;
  t: number;
  colour: string;
  text: string;
  good: boolean;
}
interface State {
  t: number;
  run: number;
  balloons: Balloon[];
  bursts: Burst[];
  spawn: number;
  score: number;
  popped: number;
  lives: number;
  escaped: number;
  over: boolean;
  endT: number;
  flash: number;
}

const pointsFor = (r: number) => (r < 22 ? 3 : r < 28 ? 2 : 1);

function BalloonPop({ onFinish, best }: GameProps) {
  const st = useRef<State>({ t: 0, run: 0, balloons: [], bursts: [], spawn: 0.3, score: 0, popped: 0, lives: LIVES, escaped: 0, over: false, endT: 0, flash: 0 });
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const playing = s.t >= READY && !s.over;

    if (playing) {
      s.run += dt;
      // difficulty: speed and spawn rate ramp over ~90 s
      const ramp = Math.min(1, s.run / 90);
      s.spawn -= dt;
      if (s.spawn <= 0) {
        s.spawn = rand(0.95, 1.25) - ramp * 0.6;
        const r = rand(18, 34);
        const thorn = s.run > 4 && chance(0.16 + ramp * 0.12);
        s.balloons.push({
          x: rand(r + 6, W - r - 6),
          y: H + r * 1.4,
          r,
          vy: rand(55, 85) + ramp * 110 + (34 - r) * 1.5,
          thorn,
          colour: thorn ? C.ink : pick(COLOURS),
          phase: rand(0, Math.PI * 2),
        });
      }
      for (const b of s.balloons) {
        b.y -= b.vy * dt;
        b.phase += dt * 2;
      }
      // taps: topmost (last drawn) balloon first
      for (const tap of input.taps) {
        for (let i = s.balloons.length - 1; i >= 0; i--) {
          const b = s.balloons[i];
          const bx = b.x + Math.sin(b.phase) * 6;
          const dx = (tap.x - bx) / (b.r + 6);
          const dy = (tap.y - b.y) / (b.r * 1.2 + 6);
          if (dx * dx + dy * dy <= 1) {
            s.balloons.splice(i, 1);
            if (b.thorn) {
              s.lives -= 1;
              s.flash = 0.35;
              s.bursts.push({ x: bx, y: b.y, t: 0, colour: C.bad, text: 'Ouch!', good: false });
              if (s.lives <= 0) s.over = true;
            } else {
              const p = pointsFor(b.r);
              s.score += p;
              s.popped += 1;
              s.bursts.push({ x: bx, y: b.y, t: 0, colour: b.colour, text: `+${p}`, good: true });
            }
            break;
          }
        }
      }
      // escapes
      s.balloons = s.balloons.filter((b) => {
        if (b.y + b.r * 1.2 + 30 < TOP) {
          if (!b.thorn) {
            s.escaped += 1;
            if (s.escaped >= MAX_ESCAPES) s.over = true;
          }
          return false;
        }
        return true;
      });
    }
    for (const p of s.bursts) p.t += dt;
    s.bursts = s.bursts.filter((p) => p.t < 0.6);
    s.flash = Math.max(0, s.flash - dt);

    // ---- draw ----
    ctx.fillStyle = '#EAF5FF';
    ctx.fillRect(0, 0, W, H);
    // soft clouds
    ctx.fillStyle = '#ffffff';
    for (const [cx, cy, k] of [
      [70, 140, 1],
      [280, 260, 1.3],
      [120, 410, 0.9],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx, cy, 22 * k, 0, Math.PI * 2);
      ctx.arc(cx + 24 * k, cy - 10 * k, 26 * k, 0, Math.PI * 2);
      ctx.arc(cx + 50 * k, cy, 20 * k, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const b of s.balloons) drawBalloon(ctx, b);
    for (const p of s.bursts) {
      const a = 1 - p.t / 0.6;
      ctx.globalAlpha = a;
      ctx.strokeStyle = p.colour;
      ctx.lineWidth = 3;
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const r0 = 8 + p.t * 50;
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(ang) * r0, p.y + Math.sin(ang) * r0);
        ctx.lineTo(p.x + Math.cos(ang) * (r0 + 8), p.y + Math.sin(ang) * (r0 + 8));
        ctx.stroke();
      }
      ctx.fillStyle = p.good ? C.ink : C.bad;
      ctx.font = '800 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y - 10 - p.t * 30);
      ctx.globalAlpha = 1;
    }
    if (s.flash > 0) {
      ctx.fillStyle = `rgba(229,64,46,${s.flash})`;
      ctx.fillRect(0, 0, W, H);
    }

    // HUD
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, TOP);
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, TOP - 2, W, 2);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(`${s.score}`, 10, TOP / 2);
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = C.muted;
    ctx.fillText(`Best ${best ?? '—'}`, 62, TOP / 2);
    // lives as hearts-ish circles
    ctx.textAlign = 'right';
    ctx.fillText('Lives', 196, TOP / 2);
    for (let i = 0; i < LIVES; i++) {
      ctx.beginPath();
      ctx.arc(208 + i * 16, TOP / 2, 6, 0, Math.PI * 2);
      ctx.fillStyle = i < s.lives ? C.coral : C.line;
      ctx.fill();
    }
    ctx.fillStyle = C.muted;
    ctx.fillText('Escaped', W - 52, TOP / 2);
    ctx.fillStyle = s.escaped >= 3 ? C.bad : C.ink;
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.fillText(`${s.escaped}/${MAX_ESCAPES}`, W - 10, TOP / 2);
    ctx.textBaseline = 'alphabetic';

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Pop balloons — avoid the spiky ones', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      drawOverlay(ctx, 'Game over', s.lives <= 0 ? 'Too many thorns' : 'Too many balloons escaped', 1);
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({
          score: s.score,
          display: `${s.score} points`,
          title: s.lives <= 0 ? 'Popped one thorn too many' : 'They got away',
          detail: `You popped ${s.popped} balloons in ${Math.round(s.run)} seconds.`,
        });
      }
    }
  };

  return (
    <Stack gap={8}>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Balloon Pop playing field: tap balloons to pop them" />
    </Stack>
  );
}

function drawBalloon(ctx: CanvasRenderingContext2D, b: Balloon) {
  const x = b.x + Math.sin(b.phase) * 6;
  const ry = b.r * 1.2;
  // string
  ctx.strokeStyle = C.muted;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, b.y + ry);
  ctx.quadraticCurveTo(x + Math.sin(b.phase * 1.3) * 8, b.y + ry + 16, x, b.y + ry + 30);
  ctx.stroke();
  if (b.thorn) {
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    const spikes = 12;
    for (let k = 0; k <= spikes * 2; k++) {
      const ang = (k / (spikes * 2)) * Math.PI * 2;
      const rr = k % 2 ? 1 : 1.28;
      const px = x + Math.cos(ang) * b.r * rr;
      const py = b.y + Math.sin(ang) * ry * rr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.bad;
    ctx.beginPath();
    ctx.ellipse(x, b.y, b.r * 0.45, ry * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.fillStyle = b.colour;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, b.y, b.r, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // knot
  ctx.beginPath();
  ctx.moveTo(x - 4, b.y + ry + 5);
  ctx.lineTo(x + 4, b.y + ry + 5);
  ctx.lineTo(x, b.y + ry - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // shine
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.ellipse(x - b.r * 0.35, b.y - ry * 0.35, b.r * 0.18, ry * 0.25, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawOverlay(ctx: CanvasRenderingContext2D, title: string, sub: string, alpha: number) {
  if (alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(23,19,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.white;
  roundRect(ctx, 30, H / 2 - 60, W - 60, 110, 18);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.fillText(title, W / 2, H / 2 - 12);
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(sub, W / 2, H / 2 + 20);
  ctx.globalAlpha = 1;
}

export default defineGame({
  Component: BalloonPop,
  scoreOrder: 'higher',
  content: {
    intro:
      'Balloon Pop fills the sky with balloons drifting upwards at different speeds. Tap them to pop them before they float away — but leave the dark, spiky thorn balloons alone.\n\nThe balloons come faster and more often the longer you last, so the game always ends eventually.',
    howTo: [
      'Tap or click a balloon to pop it.',
      'Smaller balloons are worth more points than big ones.',
      'Do not pop the black spiky thorn balloons: each one costs one of your three lives. Letting them float away is fine.',
      'If five ordinary balloons escape off the top, the game ends.',
      'The game also ends when you lose all three lives.',
    ],
    scoring: 'Large balloons score 1 point, medium 2 and small 3. Your score is the total when the game ends. Higher is better.',
    why: 'It mixes speed with restraint: you need to tap quickly but still check each target before you hit it. As the sky gets busier, ignoring the thorns becomes as important as popping everything else.',
    tips: [
      'Prioritise balloons close to the top — the ones near the bottom will wait.',
      'Small, fast balloons are worth three times as much, so take them when you can.',
      'When a thorn balloon overlaps a normal one, wait for them to separate.',
      'Use two thumbs on a phone to cover both sides of the screen.',
    ],
    controls: 'Tap or click balloons.',
  },
});
