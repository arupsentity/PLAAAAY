import { useRef } from 'react';
import { defineGame, type GameProps } from '../types';
import { Stack, C } from '../kit/ui';
import { CanvasStage, type CanvasInput } from '../kit/CanvasStage';
import { rand, clamp, chance } from '../kit/rng';

const W = 360;
const H = 540;
const TOP = 40;
const SHIP_R = 11;
const ENEMY_R = 14;
const READY = 1;

type Kind = 'hold' | 'sine' | 'dive';
interface Enemy {
  x: number;
  y: number;
  hp: number;
  max: number;
  kind: Kind;
  t: number;
  baseX: number;
  targetY: number;
  amp: number;
  freq: number;
  phase: number;
  vy: number;
  vx: number;
  diveAt: number;
  fire: number;
  hit: number;
}
interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
interface State {
  sx: number;
  sy: number;
  drag: { px: number; py: number; sx: number; sy: number } | null;
  bullets: Shot[];
  shots: Shot[];
  enemies: Enemy[];
  stars: { x: number; y: number; s: number }[];
  fireAcc: number;
  wave: number;
  wavePause: number;
  lives: number;
  inv: number;
  score: number;
  kills: number;
  t: number;
  over: boolean;
  endT: number;
}

function enemy(p: Partial<Enemy> & { x: number; y: number; kind: Kind }, wave: number): Enemy {
  const hp = wave >= 3 && chance(Math.min(0.45, 0.1 + wave * 0.04)) ? 2 : 1;
  return {
    hp, max: hp, t: 0, baseX: p.x, targetY: 0, amp: 0, freq: 1, phase: 0, vy: 80, vx: 0, diveAt: 999,
    fire: rand(1, 4), hit: 0, ...p,
  };
}

function makeWave(n: number): Enemy[] {
  const out: Enemy[] = [];
  const type = n % 3;
  if (type === 1) {
    // Formation: fly in, sway together, then peel off to dive
    const rows = Math.min(2 + Math.floor(n / 3), 4);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < 5; c++)
        out.push(enemy({ x: 60 + c * 60, y: -30 - r * 40, kind: 'hold', targetY: TOP + 50 + r * 40, amp: 30, freq: 1.1, vy: 140, diveAt: rand(4, 14) }, n));
  } else if (type === 2) {
    // Two snaking streams
    const count = Math.min(6 + n, 16);
    for (let i = 0; i < count; i++)
      out.push(enemy({ x: i % 2 ? 250 : 110, y: -30 - i * 42, kind: 'sine', amp: 70, freq: 2, phase: i * 0.5, vy: Math.min(170, 85 + n * 6) }, n));
  } else {
    // V formation sweeping down
    const k = Math.min(3 + Math.floor(n / 3), 5);
    for (let i = -k; i <= k; i++)
      out.push(enemy({ x: W / 2 + i * 30, y: -30 - Math.abs(i) * 30, kind: 'sine', amp: 24, freq: 1.4, phase: 0, vy: Math.min(150, 75 + n * 6) }, n));
  }
  return out;
}

function init(): State {
  return {
    sx: W / 2, sy: H - 70, drag: null, bullets: [], shots: [], enemies: [],
    stars: Array.from({ length: 45 }, () => ({ x: rand(0, W), y: rand(0, H), s: rand(0.6, 2) })),
    fireAcc: 0, wave: 0, wavePause: 0.2, lives: 3, inv: 0, score: 0, kills: 0, t: 0, over: false, endT: 0,
  };
}

function StarBlaster({ onFinish, best }: GameProps) {
  const st = useRef<State>(init());
  const done = useRef(false);

  const onFrame = (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => {
    const s = st.current;
    s.t += dt;
    const playing = s.t >= READY && !s.over;
    for (const b of s.stars) {
      b.y += b.s * 50 * dt;
      if (b.y > H) {
        b.y = 0;
        b.x = rand(0, W);
      }
    }

    if (playing) {
      // Movement
      if (input.taps.length) s.drag = { px: input.taps[0].x, py: input.taps[0].y, sx: s.sx, sy: s.sy };
      if (input.down && s.drag) {
        s.sx = s.drag.sx + (input.x - s.drag.px);
        s.sy = s.drag.sy + (input.y - s.drag.py);
      }
      if (!input.down) s.drag = null;
      const k = input.keys;
      s.sx += ((k.has('ArrowRight') || k.has('d') || k.has('D') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') || k.has('A') ? 1 : 0)) * 280 * dt;
      s.sy += ((k.has('ArrowDown') || k.has('s') || k.has('S') ? 1 : 0) - (k.has('ArrowUp') || k.has('w') || k.has('W') ? 1 : 0)) * 280 * dt;
      s.sx = clamp(s.sx, 16, W - 16);
      s.sy = clamp(s.sy, 300, H - 20);

      // Auto-fire
      s.fireAcc += dt;
      while (s.fireAcc >= 0.22) {
        s.fireAcc -= 0.22;
        s.bullets.push({ x: s.sx, y: s.sy - 16, vx: 0, vy: -520 });
      }
      for (const b of s.bullets) b.y += b.vy * dt;
      s.bullets = s.bullets.filter((b) => b.y > TOP - 10);

      // Waves
      if (s.enemies.length === 0) {
        s.wavePause -= dt;
        if (s.wavePause <= 0) {
          s.wave++;
          s.enemies = makeWave(s.wave);
          s.wavePause = 1.4;
        }
      }

      // Enemies
      const fireRate = 1 + s.wave * 0.08;
      for (const e of s.enemies) {
        e.t += dt;
        if (e.hit > 0) e.hit -= dt;
        if (e.kind === 'hold') {
          if (e.y < e.targetY) e.y = Math.min(e.targetY, e.y + e.vy * dt);
          e.x = e.baseX + Math.sin(s.t * e.freq) * e.amp;
          if (e.t > e.diveAt) {
            e.kind = 'dive';
            e.vy = 210 + s.wave * 5;
            e.vx = clamp((s.sx - e.x) * 0.6, -120, 120);
          }
        } else if (e.kind === 'sine') {
          e.y += e.vy * dt;
          e.x = e.baseX + Math.sin(e.t * e.freq + e.phase) * e.amp;
        } else {
          e.y += e.vy * dt;
          e.x += e.vx * dt;
        }
        if (e.y > TOP + 10 && e.y < 380) {
          e.fire -= dt * fireRate;
          if (e.fire <= 0) {
            e.fire = rand(2.5, 5);
            const dx = s.sx - e.x;
            const dy = s.sy - e.y;
            const d = Math.hypot(dx, dy) || 1;
            const sp = Math.min(260, 170 + s.wave * 6);
            s.shots.push({ x: e.x, y: e.y + 10, vx: (dx / d) * sp * 0.6, vy: Math.max(0.5, dy / d) * sp });
          }
        }
        // bullets vs enemy
        for (const b of s.bullets) {
          if (b.y < -100) continue;
          if ((b.x - e.x) ** 2 + (b.y - e.y) ** 2 < (ENEMY_R + 3) ** 2) {
            b.y = -200;
            e.hp--;
            e.hit = 0.1;
            if (e.hp <= 0) {
              s.score += 10 * e.max;
              s.kills++;
            }
          }
        }
        // ship vs enemy
        if (e.hp > 0 && s.inv <= 0 && (s.sx - e.x) ** 2 + (s.sy - e.y) ** 2 < (ENEMY_R + SHIP_R - 4) ** 2) {
          e.hp = 0;
          hurt(s);
        }
      }
      const before = s.enemies.length;
      s.enemies = s.enemies.filter((e) => e.hp > 0 && e.y < H + 30 && e.x > -60 && e.x < W + 60);
      if (before > 0 && s.enemies.length === 0) s.score += 25 * s.wave;
      s.bullets = s.bullets.filter((b) => b.y > -100);

      // Enemy shots
      for (const sh of s.shots) {
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        if (s.inv <= 0 && (sh.x - s.sx) ** 2 + (sh.y - s.sy) ** 2 < (SHIP_R + 2) ** 2) {
          sh.y = H + 100;
          hurt(s);
        }
      }
      s.shots = s.shots.filter((sh) => sh.y < H + 10 && sh.x > -10 && sh.x < W + 10);
      if (s.inv > 0) s.inv -= dt;
    }

    // Draw
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (const b of s.stars) ctx.fillRect(b.x, b.y, b.s, b.s * 2);

    ctx.fillStyle = C.sun;
    for (const b of s.bullets) ctx.fillRect(b.x - 1.5, b.y - 7, 3, 12);
    ctx.fillStyle = C.pink;
    for (const sh of s.shots) {
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const e of s.enemies) {
      ctx.fillStyle = e.hit > 0 ? '#fff' : e.max === 2 ? (e.hp === 2 ? C.violet : '#B19CFF') : e.kind === 'dive' ? C.orange : C.coral;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + 14);
      ctx.lineTo(e.x + 15, e.y - 4);
      ctx.lineTo(e.x + 7, e.y - 12);
      ctx.lineTo(e.x - 7, e.y - 12);
      ctx.lineTo(e.x - 15, e.y - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.fillRect(e.x - 6, e.y - 5, 4, 4);
      ctx.fillRect(e.x + 2, e.y - 5, 4, 4);
    }
    if (s.inv <= 0 || Math.floor(s.inv * 10) % 2 === 0) {
      ctx.fillStyle = C.sky;
      ctx.beginPath();
      ctx.moveTo(s.sx, s.sy - 17);
      ctx.lineTo(s.sx + 15, s.sy + 12);
      ctx.lineTo(s.sx + 5, s.sy + 7);
      ctx.lineTo(s.sx - 5, s.sy + 7);
      ctx.lineTo(s.sx - 15, s.sy + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.mint;
      ctx.beginPath();
      ctx.arc(s.sx, s.sy - 3, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // HUD
    ctx.fillStyle = 'rgba(23,19,58,0.9)';
    ctx.fillRect(0, 0, W, TOP);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`${s.score}`, 10, TOP / 2);
    ctx.textAlign = 'center';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(`Wave ${Math.max(1, s.wave)}  ·  Best ${best ?? '—'}`, W / 2, TOP / 2);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < s.lives ? C.sky : 'rgba(255,255,255,0.18)';
      const x = W - 16 - i * 20;
      ctx.beginPath();
      ctx.moveTo(x, TOP / 2 - 7);
      ctx.lineTo(x + 7, TOP / 2 + 6);
      ctx.lineTo(x - 7, TOP / 2 + 6);
      ctx.closePath();
      ctx.fill();
    }
    if (playing && s.enemies.length === 0 && s.wave >= 0) {
      ctx.fillStyle = '#fff';
      ctx.font = '800 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Wave ${s.wave + 1}`, W / 2, H / 2 - 40);
    }

    if (s.t < READY + 0.25) drawOverlay(ctx, 'Get ready', 'Drag or use the arrows — firing is automatic', s.t < READY - 0.2 ? 1 : Math.max(0, (READY + 0.25 - s.t) / 0.45));
    if (s.over) {
      s.endT += dt;
      drawOverlay(ctx, 'Ship down', `${s.score} points`, Math.min(1, s.endT * 3));
      if (s.endT > 0.9 && !done.current) {
        done.current = true;
        onFinish({
          score: s.score,
          display: `${s.score} points`,
          title: 'Game over',
          detail: `You destroyed ${s.kills} ${s.kills === 1 ? 'enemy' : 'enemies'} and reached wave ${Math.max(1, s.wave)}.`,
        });
      }
    }
  };

  return (
    <Stack>
      <CanvasStage width={W} height={H} onFrame={onFrame} label="Star Blaster space battle" />
    </Stack>
  );
}

function hurt(s: State) {
  s.lives--;
  s.inv = 1.6;
  s.shots = s.shots.filter((sh) => (sh.x - s.sx) ** 2 + (sh.y - s.sy) ** 2 > 90 * 90);
  if (s.lives <= 0) s.over = true;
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
  Component: StarBlaster,
  scoreOrder: 'higher',
  content: {
    intro:
      'Star Blaster is a vertical space shooter. Your ship fires on its own; your job is to steer it into good firing positions while staying out of the way of enemy craft and their shots.\n\nEnemies arrive in waves with different flight patterns — a swaying formation that sends divers at you, snaking streams, and sweeping V shapes. Each new wave is a little quicker and more aggressive.',
    howTo: [
      'Drag anywhere on the screen to move the ship (it follows your finger with an offset), or use the arrow keys.',
      'Your cannon fires automatically — line up beneath enemies to hit them.',
      'Dodge pink enemy shots and diving enemies. Each hit costs one of three lives.',
      'Purple enemies take two hits. Clear every enemy to bring in the next wave.',
    ],
    scoring: 'Enemies are worth 10 points (20 for the two-hit purple ones), and getting through a wave adds 25 times the wave number. Higher is better.',
    why: 'Because shooting is automatic, all your attention goes on positioning: staying under targets while weaving through incoming fire. Different wave patterns reward different habits, from patient sweeping to quick sidesteps.',
    tips: [
      'Against the formation, sweep slowly from side to side to rake the whole group.',
      'Divers aim where you were, so a short sideways move is enough to avoid them.',
      'Keep some vertical room below you; dropping down buys time against aimed shots.',
      'Snaking streams are easiest to hit at the edges of their swing, where they slow down.',
    ],
    controls: 'Drag on the canvas. Keyboard: arrow keys or WASD. Firing is automatic.',
  },
});
