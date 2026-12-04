import { useEffect, useRef } from 'react';

export interface CanvasInput {
  /** Pointer position in logical canvas coordinates (last known). */
  x: number;
  y: number;
  /** True while a mouse button / finger is down. */
  down: boolean;
  /** Keys currently held (KeyboardEvent.key values, e.g. "ArrowLeft", " ", "a"). */
  keys: Set<string>;
  /** Taps/clicks since the previous frame, in logical coordinates. Cleared after each frame. */
  taps: { x: number; y: number }[];
  /** Keys pressed since the previous frame (edge-triggered). Cleared after each frame. */
  pressed: Set<string>;
}

interface Props {
  /** Logical drawing size. The canvas is scaled to fit its container, keeping this aspect ratio. */
  width: number;
  height: number;
  /** Called every animation frame with dt in seconds (capped at 0.05). Draw everything here. */
  onFrame: (ctx: CanvasRenderingContext2D, dt: number, input: CanvasInput) => void;
  running?: boolean;
  label: string;
  /** Max CSS height as a viewport fraction so the game fits on phones. Default 0.72. */
  maxVh?: number;
}

const BLOCK = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ']);

/**
 * Responsive, DPR-aware canvas with a frame loop and unified mouse/touch/keyboard input.
 * Use for arcade-style games.
 */
export function CanvasStage({ width, height, onFrame, running = true, label, maxVh = 0.72 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(onFrame);
  frameRef.current = onFrame;
  const input = useRef<CanvasInput>({ x: width / 2, y: height / 2, down: false, keys: new Set(), taps: [], pressed: new Set() });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const inp = input.current;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const toLogical = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * width, y: ((e.clientY - r.top) / r.height) * height };
    };
    const down = (e: PointerEvent) => {
      const p = toLogical(e);
      inp.x = p.x;
      inp.y = p.y;
      inp.down = true;
      inp.taps.push(p);
      canvas.setPointerCapture?.(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const p = toLogical(e);
      inp.x = p.x;
      inp.y = p.y;
    };
    const up = () => {
      inp.down = false;
    };
    const kd = (e: KeyboardEvent) => {
      if (BLOCK.has(e.key)) e.preventDefault();
      if (!inp.keys.has(e.key)) inp.pressed.add(e.key);
      inp.keys.add(e.key);
    };
    const ku = (e: KeyboardEvent) => {
      inp.keys.delete(e.key);
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('resize', resize);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('resize', resize);
    };
  }, [width, height]);

  useEffect(() => {
    if (!running) return;
    const ctx = canvasRef.current!.getContext('2d')!;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      frameRef.current(ctx, dt, input.current);
      input.current.taps.length = 0;
      input.current.pressed.clear();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  return (
    <canvas
      ref={canvasRef}
      className="g-canvas"
      role="img"
      aria-label={label}
      style={{ aspectRatio: `${width} / ${height}`, maxHeight: `${maxVh * 100}vh`, maxWidth: `calc(${maxVh * 100}vh * ${width / height})` }}
    />
  );
}

/** Rounded rectangle path helper. */
export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
