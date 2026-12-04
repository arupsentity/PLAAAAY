import { useCallback, useEffect, useRef, useState } from 'react';

/** setInterval that always calls the latest callback. Pass null to pause. */
export function useInterval(cb: () => void, ms: number | null): void {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (ms === null) return;
    const id = window.setInterval(() => ref.current(), ms);
    return () => window.clearInterval(id);
  }, [ms]);
}

/** setTimeout that always calls the latest callback; re-arms when `deps` change. Pass null to cancel. */
export function useTimeout(cb: () => void, ms: number | null, deps: unknown[] = []): void {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (ms === null) return;
    const id = window.setTimeout(() => ref.current(), ms);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ms, ...deps]);
}

/**
 * Countdown timer in seconds (with 0.1s resolution).
 * Returns remaining seconds; calls onEnd once when it hits 0. `running=false` pauses.
 */
export function useCountdown(seconds: number, onEnd: () => void, running = true): number {
  const [left, setLeft] = useState(seconds);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  const firedRef = useRef(false);
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      setLeft((l) => {
        const n = Math.max(0, l - dt);
        if (n === 0 && !firedRef.current) {
          firedRef.current = true;
          window.setTimeout(() => endRef.current(), 0);
        }
        return n;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);
  return left;
}

/** requestAnimationFrame loop. cb receives dt in seconds (capped at 0.05). */
export function useAnimationFrame(cb: (dt: number, now: number) => void, running = true): void {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ref.current(dt, now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}

/** Global keydown listener (latest callback). */
export function useKeyDown(cb: (e: KeyboardEvent) => void, active = true): void {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => ref.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [active]);
}

export type SwipeDir = 'up' | 'down' | 'left' | 'right';

/**
 * Swipe detection on an element (pointer events, works with mouse + touch).
 * Attach the returned handlers to the element; set CSS `touch-action: none` on it.
 */
export function useSwipe(onSwipe: (dir: SwipeDir) => void, minDist = 24) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const ref = useRef(onSwipe);
  ref.current = onSwipe;
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  }, []);
  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < minDist) return;
      if (Math.abs(dx) > Math.abs(dy)) ref.current(dx > 0 ? 'right' : 'left');
      else ref.current(dy > 0 ? 'down' : 'up');
    },
    [minDist],
  );
  return { onPointerDown, onPointerUp };
}

/** Returns a stable function that reports elapsed ms since the last reset. */
export function useStopwatch() {
  const t0 = useRef(performance.now());
  return {
    reset: () => {
      t0.current = performance.now();
    },
    elapsed: () => performance.now() - t0.current,
  };
}
