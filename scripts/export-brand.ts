/**
 * Generates every PLAAAAY logo asset from src/brand/geometry.ts.
 * Run: npm run brand
 * Output: brand/logo/*.svg, brand/png/*.png, plus favicon/app icons in public/.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { BRAND, lockupSvg, symbolSvg, wordmarkSvg, symbolMarkup } from '../src/brand/geometry';

const out = (p: string) => new URL(`../${p}`, import.meta.url);
mkdirSync(out('brand/logo'), { recursive: true });
mkdirSync(out('brand/png'), { recursive: true });
mkdirSync(out('public/icons'), { recursive: true });

const svgs: Record<string, string> = {
  'plaaaay-logo-primary.svg': lockupSvg('light'),
  'plaaaay-logo-light-bg.svg': lockupSvg('light'),
  'plaaaay-logo-dark-bg.svg': lockupSvg('dark'),
  'plaaaay-logo-mono.svg': lockupSvg('mono'),
  'plaaaay-logo-mono-white.svg': lockupSvg('mono-white'),
  'plaaaay-logo-compact.svg': lockupSvg('light', { tight: true }),
  'plaaaay-logo-compact-dark.svg': lockupSvg('dark', { tight: true }),
  'plaaaay-wordmark.svg': wordmarkSvg('light'),
  'plaaaay-wordmark-dark-bg.svg': wordmarkSvg('dark'),
  'plaaaay-icon.svg': symbolSvg('light', 64),
  'plaaaay-icon-dark-bg.svg': symbolSvg('dark', 64),
  'plaaaay-icon-mono.svg': symbolSvg('mono', 64),
};
for (const [name, svg] of Object.entries(svgs)) writeFileSync(out(`brand/logo/${name}`), svg);

function png(svg: string, width: number, bg?: string): Buffer {
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: width }, background: bg });
  return r.render().asPng();
}

// PNG exports
const pngs: [string, string, number, string?][] = [
  ['plaaaay-logo-primary-600.png', svgs['plaaaay-logo-primary.svg'], 600],
  ['plaaaay-logo-primary-1200.png', svgs['plaaaay-logo-primary.svg'], 1200],
  ['plaaaay-logo-primary-2400.png', svgs['plaaaay-logo-primary.svg'], 2400],
  ['plaaaay-logo-dark-bg-1200.png', svgs['plaaaay-logo-dark-bg.svg'], 1200, BRAND.colors.ink],
  ['plaaaay-logo-mono-1200.png', svgs['plaaaay-logo-mono.svg'], 1200],
  ['plaaaay-logo-compact-600.png', svgs['plaaaay-logo-compact.svg'], 600],
  ['plaaaay-icon-32.png', svgs['plaaaay-icon.svg'], 32],
  ['plaaaay-icon-64.png', svgs['plaaaay-icon.svg'], 64],
  ['plaaaay-icon-180.png', svgs['plaaaay-icon.svg'], 180],
  ['plaaaay-icon-512.png', svgs['plaaaay-icon.svg'], 512],
  ['plaaaay-icon-1024.png', svgs['plaaaay-icon.svg'], 1024],
];
for (const [name, svg, w, bg] of pngs) writeFileSync(out(`brand/png/${name}`), png(svg, w, bg));

// Website icons
writeFileSync(out('public/favicon.svg'), symbolSvg('light', 64, 'fav'));
writeFileSync(out('public/icons/icon-32.png'), png(symbolSvg('light', 64), 32));
writeFileSync(out('public/icons/apple-touch-icon.png'), png(
  // Apple adds its own corner mask, so give it a full-bleed square tile.
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${BRAND.colors.ink}"/>${symbolMarkup('light', 'ap')}</svg>`,
  180,
));
writeFileSync(out('public/icons/icon-192.png'), png(symbolSvg('light', 64), 192));
writeFileSync(out('public/icons/icon-512.png'), png(symbolSvg('light', 64), 512));
// Maskable icon: symbol inside the 80% safe zone on a full-bleed tile
writeFileSync(out('public/icons/icon-maskable-512.png'), png(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${BRAND.colors.ink}"/><g transform="translate(9.6 9.6) scale(0.7)">${symbolMarkup('light', 'mk')}</g></svg>`,
  512,
));

// Social share image (1200x630)
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<rect width="1200" height="630" fill="${BRAND.colors.paper}"/>
<circle cx="1090" cy="80" r="140" fill="${BRAND.colors.sun}" opacity=".9"/>
<circle cx="110" cy="590" r="120" fill="${BRAND.colors.mint}" opacity=".9"/>
<rect x="960" y="430" width="160" height="160" rx="40" fill="${BRAND.colors.violet}" transform="rotate(14 1040 510)"/>
<rect x="60" y="40" width="110" height="110" rx="28" fill="${BRAND.colors.coral}" transform="rotate(-12 115 95)"/>
<g transform="translate(170 215)">${lockupSvg('light', { uid: 'og' }).replace(/^<svg[^>]*>/, '<svg x="0" y="0" width="860" height="200" viewBox="' + (lockupSvg('light').match(/viewBox="([^"]+)"/)![1]) + '">')}</g>
</svg>`;
writeFileSync(out('public/og-image.png'), png(og, 1200));
writeFileSync(out('brand/png/plaaaay-social-card-1200x630.png'), png(og, 1200));

console.log(`Wrote ${Object.keys(svgs).length} SVGs, ${pngs.length} PNGs and site icons.`);
