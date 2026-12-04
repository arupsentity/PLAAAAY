import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { rand, clamp, chance, randInt } from '../kit/rng';

const W = 360;
const H = 540;
const TOP = 40;
const BY = 482; // basket top
const BW = 84;
const BH = 34;
const READY = 1;
const LIMIT = 3;

type Kind = 'apple' | 'lemon' | 'plum' | 'spike';
interface Item {
  x: number;
  y: number;
  vy: number;
  r: number;
  kind: Kind;
  rot: number;
}
interface Pop {
  x: number;
  y: number;
  t: number;
  good: boolean;
  text: string;
}
interface State {
  bx: number;
  lastIn: number;
  items: Item[];
  pops: Pop[];
  spawn: number;
  score: number;
  caught: number;
  missed: number;
  bad: number;
  runT: number;
  t: number;
  shake: number;
  over: boolean;
  endT: number;
}

function CatchCascade({ onFinish, best }: GameProps) {
  const st = useRef<State>({ bx: W / 2, lastIn: W / 2, items: [], pops: [], spawn: 0.4, score: 0, caught: 0, missed: 0, bad: 0, runT: 0, t: 0, shake: 0, over: false, endT: 0 });
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const playing = s.t >= READY && !s.over;

    if (playing) {
      s.runT += dt;
      if (input.x !== s.lastIn) {
        s.bx = input.x;
        s.lastIn = input.x;
      }
      const k = input.keys;
      s.bx += ((k.has('ArrowRight') || k.has('d') || k.has('D') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') || k.has('A') ? 1 : 0)) * 460 * dt;
      s.bx = clamp(s.bx, BW / 2, W - BW / 2);

      s.spawn -= dt;
      if (s.spawn <= 0) {
        s.spawn = Math.max(0.33, 0.95 - s.runT * 0.011) * rand(0.75, 1.25);
        const badChance = Math.min(0.38, 0.22 + s.runT * 0.002);
        const kind: Kind = chance(badChance) ? 'spike' : (['apple', 'lemon', 'plum'] as const)[randInt(0, 2)];
        const r = kind === 'plum' ? 11 : 14;
        s.items.push({ x: rand(r + 6, W - r - 6), y: TOP - r, vy: Math.min(390, 140 + s.runT * 3.2) + rand(-15, 35), r, kind, rot: rand(0, 6) });
      }
      for (const it of s.items) {
        it.y += it.vy * dt;
        it.rot += dt * (it.kind === 'spike' ? 3 : 1);
        // Caught: the item's centre reaches the basket rim within its width
        if (it.y + it.r * 0.4 >= BY && it.y - it.r < BY + 14 && Math.abs(it.x - s.bx) < BW / 2 + it.r * 0.3) {
          if (it.kind === 'spike') {
            s.bad++;
            s.shake = 0.3;
            s.pops.push({ x: it.x, y: BY - 10, t: 0, good: false, text: 'Ouch' });
          } else {
            const pts = it.kind === 'plum' ? 15 : 10;
            s.score += pts;
            s.caught++;
            s.pops.push({ x: it.x, y: BY - 10, t: 0, good: true, text: `+${pts}` });
          }
          it.y = H + 200;
        } else if (it.y - it.r > H && it.y < H + 150) {
          if (it.kind !== 'spike') {
            s.missed++;
            s.pops.push({ x: it.x, y: H - 20, t: 0, good: false, text: 'Missed' });
          }
          it.y = H + 200;
        }
      }
      s.items = s.items.filter((it) => it.y < H + 150);
      if (s.missed >= LIMIT || s.bad >= LIMIT) s.over = true;
    }
    for (const p of s.pops) p.t += dt;
    s.pops = s.pops.filter((p) => p.t < 0.8);
    if (s.shake > 0) s.shake -= dt;

    // Draw
    ctx.fillStyle = '#EAF7EE';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#D8F0DF';
    for (let i = 0; i < 6; i++) ctx.fillRect(i * 60 + 20, TOP, 20, H - TOP);
    ctx.fillStyle = C.lime;
    ctx.fillRect(0, H - 22, W, 22);
    for (const it of s.items) drawItem(ctx, it);

    // Basket
    const sx = s.shake > 0 ? Math.sin(s.t * 80) * 4 : 0;
    const x0 = s.bx - BW / 2 + sx;
    ctx.fillStyle = C.orange;
    ctx.beginPath();
    ctx.moveTo(x0, BY);
    ctx.lineTo(x0 + BW, BY);
    ctx.lineTo(x0 + BW - 10, BY + BH);
    ctx.lineTo(x0 + 10, BY + BH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(23,19,58,0.25)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x0 + 3 + i * 1.5, BY + (BH * i) / 3);
      ctx.lineTo(x0 + BW - 3 - i * 1.5, BY + (BH * i) / 3);
      ctx.stroke();
    }
    ctx.fillStyle = '#C9601A';
    roundRect(ctx, x0 - 3, BY - 4, BW + 6, 8, 4);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const p of s.pops) {
      ctx.globalAlpha = 1 - p.t / 0.8;
      ctx.fillStyle = p.good ? C.ok : C.bad;
      ctx.font = '800 16px system-ui, sans-serif';
      ctx.fillText(p.text, p.x, p.y - p.t * 40);
    }
    ctx.globalAlpha = 1;

    // HUD
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, W, TOP);
    ctx.fillStyle = '#fff';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${s.score}`, 10, TOP / 2);
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText(`Best ${best ?? '—'}`, 70, TOP / 2);
    ctx.textAlign = 'right';
    ctx.fillText('Missed', W - 150, TOP / 2);
    ctx.fillText('Spikes', W - 60, TOP / 2);
    for (let i = 0; i < LIMIT; i++) {
      ctx.fillStyle = i < s.missed ? C.coral : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(W - 142 + i * 13 + 4, TOP / 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i < s.bad ? C.violet : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(W - 52 + i * 13 + 4, TOP / 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Catch fruit, dodge the spiky balls', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      drawOverlay(ctx, s.bad >= LIMIT ? 'Too many spikes' : 'Too many missed', `${s.score} points`, Math.min(1, s.endT * 3));
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({
          score: s.score,
          display: `${s.score} points`,
          title: 'Game over',
          detail: `You caught ${s.caught} pieces of fruit in ${Math.round(s.runT)} seconds.`,
        });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Catch Cascade orchard" />
    </Stack>
  );
}

function drawItem(ctx: CanvasRenderingContext2D, it: Item) {
  const { x, y, r } = it;
  if (it.kind === 'spike') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(it.rot);
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const rr = i % 2 ? r * 0.7 : r * 1.25;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.violet;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (it.kind === 'lemon') {
    ctx.fillStyle = C.sun;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.15, r * 0.85, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = it.kind === 'apple' ? C.coral : C.pink;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7A4A1F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - r + 2);
    ctx.lineTo(x + 2, y - r - 5);
    ctx.stroke();
  }
  ctx.fillStyle = C.lime;
  ctx.beginPath();
  ctx.ellipse(x + 5, y - r - 2, 5, 2.5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.3, r * 0.25, 0, Math.PI * 2);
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
  Component: CatchCascade,
  scoreOrder: 'higher',
  content: {
    intro:
      'Catch Cascade is a falling-objects game with a basket. Round fruit tumbles from the top of the orchard, mixed in with dark spiky balls you definitely do not want.\n\nCatch the good stuff, let the spikes fall past, and keep going as the shower grows faster and busier.',
    howTo: [
      'Move the basket by dragging, moving the mouse, or holding the left and right arrow keys.',
      'Catch apples, lemons and small pink plums in the basket.',
      'Let the black spiky balls fall to the ground — catching one counts against you.',
      'The game ends when you have missed 3 pieces of fruit or caught 3 spiky balls.',
    ],
    scoring: 'Apples and lemons are worth 10 points and the smaller plums 15. Higher is better.',
    why: 'It is a game of constant small decisions: which piece to go for, and whether a fruit is worth reaching for when a spike is falling right beside it. As the pace builds you have to plan a path through several items at once.',
    tips: [
      'Keep the basket under the lowest fruit, then drift towards the next one.',
      'If a spike and a fruit land close together, it is often better to sacrifice the fruit.',
      'Plums are small but worth more — grab them when it is safe.',
      'Use short movements; overshooting is how most spikes get caught.',
    ],
    controls: 'Drag on the canvas or move the mouse. Keyboard: left/right arrows or A/D.',
  },
});
