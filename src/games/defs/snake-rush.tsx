import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, roundRect, type CanvasInput } from '../kit/CanvasStage';
import { randInt } from '../kit/rng';

const W = 360;
const H = 540;
const TOP = 40;
const CELL = 20;
const COLS = 18;
const ROWS = 25;
const READY = 1;

type Dir = 'up' | 'down' | 'left' | 'right';
interface Pt {
  x: number;
  y: number;
}
const VEC: Record<Dir, Pt> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPP: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
const KEYS: Record<string, Dir> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
};

interface State {
  snake: Pt[];
  dir: Dir;
  queue: Dir[];
  food: Pt;
  acc: number;
  step: number;
  eaten: number;
  t: number;
  over: boolean;
  won: boolean;
  endT: number;
  swipe: Pt | null;
  pulse: number;
}

function placeFood(snake: Pt[]): Pt | null {
  const free: Pt[] = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!snake.some((p) => p.x === x && p.y === y)) free.push({ x, y });
  return free.length ? free[randInt(0, free.length - 1)] : null;
}

function init(): State {
  const snake = [{ x: 6, y: 12 }, { x: 5, y: 12 }, { x: 4, y: 12 }];
  return { snake, dir: 'right', queue: [], food: placeFood(snake) ?? { x: 12, y: 12 }, acc: 0, step: 0.17, eaten: 0, t: 0, over: false, won: false, endT: 0, swipe: null, pulse: 0 };
}

function SnakeRush({ onFinish, best }: GameProps) {
  const st = useRef<State>(init());
  const done = useRef(false);

  const turn = (d: Dir) => {
    const s = st.current;
    if (s.over) return;
    const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
    if (d === last || d === OPP[last] || s.queue.length >= 3) return;
    s.queue.push(d);
  };

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    s.pulse += dt;

    // Input: keys
    input.pressed.forEach((k) => {
      const d = KEYS[k];
      if (d) turn(d);
    });
    // Input: swipe on the board (fires mid-drag for responsiveness)
    if (input.taps.length && !s.swipe) s.swipe = { ...input.taps[0] };
    if (input.down && s.swipe) {
      const dx = input.x - s.swipe.x;
      const dy = input.y - s.swipe.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) {
        turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
        s.swipe = { x: input.x, y: input.y };
      }
    }
    if (!input.down) s.swipe = null;

    // Step the snake at a fixed, frame-rate-independent pace
    if (s.t >= READY && !s.over) {
      s.acc += dt;
      while (s.acc >= s.step && !s.over) {
        s.acc -= s.step;
        if (s.queue.length) s.dir = s.queue.shift()!;
        const h = s.snake[0];
        const v = VEC[s.dir];
        const n = { x: h.x + v.x, y: h.y + v.y };
        const eat = n.x === s.food.x && n.y === s.food.y;
        const body = eat ? s.snake : s.snake.slice(0, -1);
        if (n.x < 0 || n.y < 0 || n.x >= COLS || n.y >= ROWS || body.some((p) => p.x === n.x && p.y === n.y)) {
          s.over = true;
          break;
        }
        s.snake.unshift(n);
        if (eat) {
          s.eaten++;
          s.step = Math.max(0.075, s.step - 0.004);
          const f = placeFood(s.snake);
          if (f) s.food = f;
          else {
            s.over = true;
            s.won = true;
          }
        } else s.snake.pop();
      }
    }

    // Draw
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#FFF1DD' : '#FFF8EE';
        ctx.fillRect(x * CELL, TOP + y * CELL, CELL, CELL);
      }
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, TOP + 1, W - 2, H - TOP - 2);

    // Food
    const fx = s.food.x * CELL + CELL / 2;
    const fy = TOP + s.food.y * CELL + CELL / 2;
    const pr = 7 + Math.sin(s.pulse * 6) * 1;
    ctx.fillStyle = C.coral;
    ctx.beginPath();
    ctx.arc(fx, fy + 1, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.lime;
    ctx.beginPath();
    ctx.ellipse(fx + 3, fy - 7, 4, 2, -0.6, 0, Math.PI * 2);
    ctx.fill();

    // Snake
    s.snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? C.ok : i % 2 ? C.mint : '#2BD6A2';
      roundRect(ctx, p.x * CELL + 1, TOP + p.y * CELL + 1, CELL - 2, CELL - 2, i === 0 ? 7 : 5);
      ctx.fill();
    });
    const h = s.snake[0];
    const v = VEC[s.dir];
    const hx = h.x * CELL + CELL / 2;
    const hy = TOP + h.y * CELL + CELL / 2;
    ctx.fillStyle = '#fff';
    for (const side of [-1, 1]) {
      const ex = hx + v.x * 3 + v.y * side * 4.5;
      const ey = hy + v.y * 3 + v.x * side * 4.5;
      ctx.beginPath();
      ctx.arc(ex, ey, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + v.x, ey + v.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = C.ink;
      ctx.fill();
    }

    // HUD
    ctx.fillStyle = C.ink;
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(`Food ${s.eaten}`, 10, TOP / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.muted;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(`Best ${best ?? '—'}`, W - 10, TOP / 2);

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Swipe, use the arrows or the pad', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));

    if (s.over) {
      s.endT += dt;
      drawOverlay(ctx, s.won ? 'Board full!' : 'Crash!', `${s.eaten} food eaten`, Math.min(1, s.endT * 3));
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({
          score: s.eaten,
          display: `${s.eaten} food`,
          title: s.won ? 'You filled the board' : 'Game over',
          detail: `Your snake grew to ${s.snake.length} segments before the run ended.`,
        });
      }
    }
  };

  const ROT: Record<Dir, number> = { up: 0, right: 90, down: 180, left: 270 };
  const pad = (d: Dir, area: string) => (
    <button
      type="button"
      className="g-btn g-btn-ghost"
      aria-label={`Turn ${d}`}
      onPointerDown={(e) => {
        e.preventDefault();
        turn(d);
      }}
      style={{ gridArea: area, minHeight: 50, minWidth: 0, padding: 0, fontSize: 22, touchAction: 'none' }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: `rotate(${ROT[d]}deg)` }}>
        <path d="M12 4 L21 19 L3 19 Z" fill="currentColor" />
      </svg>
    </button>
  );

  return (
    <Stack gap={10}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'center', touchAction: 'none' }}>
        <CanvasStage width={W} height={H} onFrame={onFrame} label="Snake Rush board" maxVh={0.56} />
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateAreas: '". u ." "l d r"',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 6,
          width: '100%',
          maxWidth: 210,
        }}
      >
        {pad('up', 'u')}
        {pad('left', 'l')}
        {pad('down', 'd')}
        {pad('right', 'r')}
      </div>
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
  Component: SnakeRush,
  scoreOrder: 'higher',
  content: {
    intro:
      'Snake Rush is the classic grid snake: steer a growing line around a walled board and eat the red fruit that appears one piece at a time.\n\nEvery bite makes you one segment longer and nudges the pace up a little, so the board gets crowded just as things speed up.',
    howTo: [
      'Press Play and wait for the short "Get ready" message.',
      'Steer with the arrow keys or WASD, swipe on the board, or tap the on-screen arrow pad.',
      'Guide the head onto the fruit to eat it and grow by one segment.',
      'Avoid the outer walls and your own body — touching either ends the run.',
    ],
    scoring: 'You score one point for every piece of fruit eaten. Higher is better, and your best run is saved on this device.',
    why: 'Snake is a planning game disguised as a reflex game. Early on it is about quick turns, but once your tail is long you have to think several moves ahead so you do not box yourself in.',
    tips: [
      'Turns are queued, so you can tap two directions quickly to make a tight U-turn.',
      'Hug the walls in loose loops when you are long; it keeps the middle open for manoeuvring.',
      'Do not chase fruit in a straight line if it means cutting across your own tail.',
      'The speed rises gently with each bite, so settle into a rhythm early.',
    ],
    controls: 'Arrow keys or WASD, swipe on the board, or tap the arrow pad below it.',
  },
});
