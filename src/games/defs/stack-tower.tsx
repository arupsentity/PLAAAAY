import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';

const W = 360;
const H = 540;
const BH = 26;
const BASE_Y = H - 40; // world y of the top of the ground
const READY = 1;
const PERFECT = 5;
const COLORS = [C.coral, C.orange, C.sun, C.lime, C.mint, C.teal, C.sky, C.violet, C.pink];

interface Block {
  x: number;
  w: number;
}
interface Falling {
  x: number;
  y: number;
  w: number;
  vy: number;
  vr: number;
  rot: number;
  color: string;
}
interface State {
  blocks: Block[];
  mx: number;
  mw: number;
  dir: number;
  cam: number;
  falling: Falling[];
  perfects: number;
  flash: number;
  t: number;
  over: boolean;
  endT: number;
}

const colorOf = (i: number) => COLORS[i % COLORS.length];
const topOf = (i: number) => BASE_Y - (i + 1) * BH; // world y of block i's top edge
const speedFor = (placed: number) => Math.min(340, 150 + placed * 7);

function StackTower({ onFinish, best }: GameProps) {
  const st = useRef<State>({ blocks: [{ x: 80, w: 200 }], mx: -200, mw: 200, dir: 1, cam: 0, falling: [], perfects: 0, flash: 0, t: 0, over: false, endT: 0 });
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const placed = s.blocks.length - 1;
    const playing = s.t >= READY && !s.over;

    if (playing) {
      s.mx += s.dir * speedFor(placed) * dt;
      if (s.dir > 0 && s.mx > W - s.mw) {
        s.mx = W - s.mw;
        s.dir = -1;
      } else if (s.dir < 0 && s.mx < 0) {
        s.mx = 0;
        s.dir = 1;
      }
      if (input.taps.length || input.pressed.has(' ') || input.pressed.has('Enter') || input.pressed.has('ArrowDown')) {
        const prev = s.blocks[s.blocks.length - 1];
        const idx = s.blocks.length;
        const L = Math.max(s.mx, prev.x);
        const Rr = Math.min(s.mx + s.mw, prev.x + prev.w);
        const ov = Rr - L;
        if (ov <= 0) {
          s.falling.push({ x: s.mx, y: topOf(idx), w: s.mw, vy: 0, vr: s.dir * 1.5, rot: 0, color: colorOf(idx) });
          s.over = true;
        } else if (Math.abs(s.mx - prev.x) <= PERFECT) {
          s.blocks.push({ x: prev.x, w: prev.w });
          s.perfects++;
          s.flash = 0.35;
        } else {
          // Trim the overhang and let it drop
          const cutX = s.mx < prev.x ? s.mx : Rr;
          const cutW = s.mw - ov;
          s.falling.push({ x: cutX, y: topOf(idx), w: cutW, vy: 0, vr: (s.mx < prev.x ? -1 : 1) * 2, rot: 0, color: colorOf(idx) });
          s.blocks.push({ x: L, w: ov });
        }
        if (!s.over) {
          const top = s.blocks[s.blocks.length - 1];
          s.mw = top.w;
          s.dir = s.blocks.length % 2 ? 1 : -1;
          s.mx = s.dir > 0 ? -s.mw : W;
        }
      }
    }
    // Camera follows the tower top so the active row sits around y=200
    const targetCam = Math.max(0, s.blocks.length * BH - 280);
    s.cam += (targetCam - s.cam) * Math.min(1, dt * 6);
    for (const f of s.falling) {
      f.vy += 1400 * dt;
      f.y += f.vy * dt;
      f.rot += f.vr * dt;
    }
    s.falling = s.falling.filter((f) => f.y + s.cam < H + 100);
    if (s.flash > 0) s.flash -= dt;

    // Draw
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#E9E2FF');
    g.addColorStop(1, C.paper);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(0, s.cam);
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, BASE_Y, W, 400);
    s.blocks.forEach((b, i) => {
      ctx.fillStyle = i === 0 ? C.muted : colorOf(i);
      roundRect(ctx, b.x, topOf(i), b.w, BH - 2, 4);
      ctx.fill();
    });
    if (!s.over) {
      const idx = s.blocks.length;
      ctx.fillStyle = colorOf(idx);
      roundRect(ctx, s.mx, topOf(idx), s.mw, BH - 2, 4);
      ctx.fill();
      if (s.flash > 0) {
        const top = s.blocks[s.blocks.length - 1];
        ctx.strokeStyle = `rgba(255,255,255,${s.flash * 2.5})`;
        ctx.lineWidth = 3;
        roundRect(ctx, top.x - 4, topOf(idx - 1) - 4, top.w + 8, BH + 6, 6);
        ctx.stroke();
      }
    }
    for (const f of s.falling) {
      ctx.save();
      ctx.translate(f.x + f.w / 2, f.y + BH / 2);
      ctx.rotate(f.rot);
      ctx.fillStyle = f.color;
      ctx.globalAlpha = 0.85;
      roundRect(ctx, -f.w / 2, -BH / 2, f.w, BH - 2, 4);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // HUD
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.ink;
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.fillText(`${placed}`, W / 2, 56);
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillStyle = C.muted;
    ctx.fillText(`Best ${best ?? '—'}  ·  Perfect drops ${s.perfects}`, W / 2, 92);
    if (s.flash > 0) {
      ctx.fillStyle = C.ok;
      ctx.font = '800 20px system-ui, sans-serif';
      ctx.fillText('Perfect!', W / 2, 122);
    }

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Tap or press Space to drop', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      if (s.endT > 0.5) drawOverlay(ctx, 'Missed!', `${placed} floors high`, Math.min(1, (s.endT - 0.5) * 3));
      if (s.endT > 1.2 && !done.current) {
        done.current = true;
        onFinish({
          score: placed,
          display: `${placed} ${placed === 1 ? 'floor' : 'floors'}`,
          title: 'Tower complete',
          detail: `You stacked ${placed} ${placed === 1 ? 'block' : 'blocks'}, ${s.perfects} of them perfectly aligned.`,
        });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Stack Tower" />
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
  Component: StackTower,
  scoreOrder: 'higher',
  content: {
    intro:
      'Stack Tower is a one-button timing game. A block slides back and forth above your tower; tap to drop it and build upwards.\n\nAny part of the block that hangs over the edge is sliced off, so every sloppy drop leaves you a narrower block to work with. Line it up perfectly and you keep the full width.',
    howTo: [
      'Watch the sliding block above the top of the tower.',
      'Tap anywhere, or press Space, to drop it.',
      'The overhanging part is cut away and falls; the rest becomes the new top.',
      'A drop within a few pixels counts as perfect and keeps the width.',
      'Miss the tower completely and the game ends.',
    ],
    scoring: 'Your score is the number of blocks stacked on the base. Higher is better.',
    why: 'Stack Tower is all about anticipation: the block keeps moving while your finger travels, so you learn to press slightly before it lines up. The speed creeps up with height, which steadily tightens the timing window.',
    tips: [
      'Look at the edge of the block, not its centre — matching one edge is easier to judge.',
      'Press a fraction early; the slide speed increases as the tower grows.',
      'Blocks alternate sides, so get used to judging from both directions.',
      'Once the block is narrow, focus on survival rather than perfection.',
    ],
    controls: 'Tap or click anywhere. Keyboard: Space, Enter or Down arrow.',
  },
});
