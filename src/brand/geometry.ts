/**
 * PLAAAAY logo geometry — single source of truth.
 *
 * Concept "Quad Play":
 *  - Symbol: a rounded play triangle sliced into four bands, one per "A".
 *    The four bands taper toward the tip, like motion compressing into a press of Play.
 *  - Wordmark: monoline rounded lettering. The four A's rise in a crescendo
 *    (each apex higher than the last) — the sound of someone shouting "PLAAAAY" —
 *    and each A carries one of the four brand "button" colours.
 *
 * Everything is built from strokes with round caps/joins so the lettering stays
 * friendly and scales cleanly. Used by the React <Logo/> component and by
 * scripts/export-brand.ts (SVG/PNG exports), so assets never drift apart.
 */

export const BRAND = {
  name: 'PLAAAAY',
  colors: {
    ink: '#17133A',
    inkSoft: '#2A2463',
    paper: '#FFF8EE',
    white: '#FFFFFF',
    coral: '#FF5A47',
    sun: '#FFC233',
    mint: '#1FC995',
    violet: '#7A5CFF',
    // deeper tones used where the bright tones would lack contrast on light backgrounds
    sunDeep: '#F2A500',
    mintDeep: '#0FAF7F',
  },
} as const;

export type LogoVariant = 'light' | 'dark' | 'mono' | 'mono-white';

interface Palette {
  letters: string;
  a: [string, string, string, string];
  tile: string;
  bands: [string, string, string, string];
}

export function palette(variant: LogoVariant): Palette {
  const c = BRAND.colors;
  switch (variant) {
    case 'dark':
      return { letters: c.white, a: [c.coral, c.sun, c.mint, c.violet], tile: c.inkSoft, bands: [c.coral, c.sun, c.mint, c.violet] };
    case 'mono':
      return { letters: c.ink, a: [c.ink, c.ink, c.ink, c.ink], tile: c.ink, bands: [c.white, c.white, c.white, c.white] };
    case 'mono-white':
      return { letters: c.white, a: [c.white, c.white, c.white, c.white], tile: c.white, bands: [c.ink, c.ink, c.ink, c.ink] };
    case 'light':
    default:
      return { letters: c.ink, a: [c.coral, c.sunDeep, c.mintDeep, c.violet], tile: c.ink, bands: [c.coral, c.sun, c.mint, c.violet] };
  }
}

/* ------------------------------------------------------------------ */
/* Symbol (64 x 64)                                                    */
/* ------------------------------------------------------------------ */

const TRI = 'M21 15.5 L21 48.5 L51 32 Z';
const TX0 = 17.5; // visible left edge (incl. rounded stroke)
const TX1 = 54.5; // visible tip

/** Inner SVG markup of the symbol in a 64x64 box. `uid` keeps mask ids unique per page. */
export function symbolMarkup(variant: LogoVariant, uid = 'p'): string {
  const p = palette(variant);
  const bandW = (TX1 - TX0) / 4;
  const bands = p.bands
    .map((col, i) => {
      // outer bands overshoot so the rounded corners of the mask are fully covered
      const x0 = i === 0 ? 10 : TX0 + i * bandW;
      const x1 = i === 3 ? 60 : TX0 + (i + 1) * bandW;
      return `<rect x="${x0.toFixed(2)}" y="8" width="${(x1 - x0).toFixed(2)}" height="48" fill="${col}"/>`;
    })
    .join('');
  const gaps = [1, 2, 3]
    .map((i) => `<rect x="${(TX0 + i * bandW - 0.8).toFixed(2)}" y="8" width="1.6" height="48" fill="${p.tile}"/>`)
    .join('');
  return (
    `<rect x="0" y="0" width="64" height="64" rx="17" fill="${p.tile}"/>` +
    `<mask id="${uid}-tri" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">` +
    `<path d="${TRI}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></mask>` +
    `<g mask="url(#${uid}-tri)">${bands}${gaps}</g>`
  );
}

export function symbolSvg(variant: LogoVariant = 'light', size = 64, uid = 'p'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="PLAAAAY">${symbolMarkup(variant, uid)}</svg>`;
}

/* ------------------------------------------------------------------ */
/* Wordmark                                                            */
/* ------------------------------------------------------------------ */

const SW = 14; // stroke width
const BASE = 80;
const CAP = 24;

interface AShape { x: number; top: number }

function aPath(a: AShape, w = 40): string {
  const apex = a.x + w / 2;
  const left = a.x;
  const right = a.x + w;
  // crossbar at fixed height, trimmed to sit inside the legs
  const barY = 62;
  const t = (BASE - barY) / (BASE - a.top);
  const bl = left + (apex - left) * t + 4;
  const br = right - (right - apex) * t - 4;
  return `M${left} ${BASE}L${apex} ${a.top}L${right} ${BASE}M${bl.toFixed(1)} ${barY}H${br.toFixed(1)}`;
}

export interface WordmarkLayout {
  width: number;
  height: number;
  minY: number;
  paths: { d: string; role: 'letter' | 'a0' | 'a1' | 'a2' | 'a3' }[];
}

/** tight = compact lockup with slightly smaller crescendo and spacing */
export function wordmarkLayout(tight = false): WordmarkLayout {
  const gap = tight ? 16 : 19;
  const rise = tight ? 5 : 7;
  const paths: WordmarkLayout['paths'] = [];
  let x = 10;
  // P
  paths.push({ d: `M${x} ${BASE}V${CAP}H${x + 15}a16 16 0 0 1 0 32H${x}`, role: 'letter' });
  x += 31 + gap + 2;
  // L
  paths.push({ d: `M${x} ${CAP}V${BASE}H${x + 24}`, role: 'letter' });
  x += 24 + gap + 3;
  // A A A A — crescendo
  for (let i = 0; i < 4; i++) {
    paths.push({ d: aPath({ x, top: CAP - rise * i }), role: (`a${i}` as 'a0') });
    x += 40 + gap - 1;
  }
  x += 1;
  // Y
  paths.push({ d: `M${x} ${CAP}L${x + 19} 53L${x + 38} ${CAP}M${x + 19} 53V${BASE}`, role: 'letter' });
  x += 38;
  const minY = CAP - rise * 3 - SW / 2 - 2;
  return { width: x + SW / 2 + 3, height: BASE + SW / 2 + 2 - minY, minY, paths };
}

export function wordmarkMarkup(variant: LogoVariant, tight = false, dx = 0, dy = 0, scale = 1): string {
  const p = palette(variant);
  const L = wordmarkLayout(tight);
  const color = (role: string) => (role === 'letter' ? p.letters : p.a[Number(role.slice(1))]);
  const inner = L.paths
    .map((q) => `<path d="${q.d}" stroke="${color(q.role)}"/>`)
    .join('');
  return `<g transform="translate(${dx} ${dy}) scale(${scale})" fill="none" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
}

export function wordmarkSvg(variant: LogoVariant = 'light', tight = false): string {
  const L = wordmarkLayout(tight);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${L.minY} ${L.width} ${L.height}" width="${L.width}" height="${L.height}" role="img" aria-label="PLAAAAY">${wordmarkMarkup(variant, tight)}</svg>`;
}

/** Horizontal lockup: symbol + wordmark. */
export function lockupSvg(variant: LogoVariant = 'light', opts: { tight?: boolean; uid?: string; height?: number } = {}): string {
  const tight = !!opts.tight;
  const L = wordmarkLayout(tight);
  // Symbol is drawn at the height of the wordmark's cap+descent region.
  const symSize = 74;
  const gap = tight ? 14 : 20;
  const wmScale = 0.86;
  const wmH = L.height * wmScale;
  const totalH = Math.max(symSize, wmH);
  const symY = (totalH - symSize) / 2;
  const wmY = (totalH - wmH) / 2 - L.minY * wmScale;
  const width = symSize + gap + L.width * wmScale;
  const h = opts.height ?? totalH;
  const w = (width / totalH) * h;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width.toFixed(1)} ${totalH.toFixed(1)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" role="img" aria-label="PLAAAAY">` +
    `<g transform="translate(0 ${symY.toFixed(1)}) scale(${symSize / 64})">${symbolMarkup(variant, opts.uid ?? 'lk')}</g>` +
    wordmarkMarkup(variant, tight, symSize + gap, wmY, wmScale) +
    `</svg>`
  );
}
