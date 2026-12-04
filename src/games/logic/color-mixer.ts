/** Colour maths for Colour Mixer: HSL -> sRGB -> CIELAB, delta E (CIE76). */
export interface HSL { h: number; s: number; l: number } // h 0-360, s/l 0-100

export function hslToRgb({ h, s, l }: HSL): [number, number, number] {
  const S = s / 100;
  const L = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

export const hslCss = (c: HSL): string => `hsl(${Math.round(c.h)} ${Math.round(c.s)}% ${Math.round(c.l)}%)`;

function rgbToLab([r, g, b]: [number, number, number]): [number, number, number] {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const R = lin(r);
  const G = lin(g);
  const B = lin(b);
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const Y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(X);
  const fy = f(Y);
  const fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function deltaE(a: HSL, b: HSL): number {
  const A = rgbToLab(hslToRgb(a));
  const B = rgbToLab(hslToRgb(b));
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
}

/** 100 = identical; drops 1 point per delta-E unit, floored at 0. */
export function accuracy(target: HSL, guess: HSL): number {
  return Math.max(0, Math.round(100 - deltaE(target, guess)));
}

export function randomTarget(): HSL {
  return {
    h: Math.floor(Math.random() * 360),
    s: 35 + Math.floor(Math.random() * 56),
    l: 30 + Math.floor(Math.random() * 41),
  };
}
