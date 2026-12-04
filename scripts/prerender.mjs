/**
 * Static prerendering + SEO files.
 * Runs after `vite build` (client) and `vite build --ssr` (server bundle).
 * Writes dist/<route>/index.html for every route, dist/404.html, sitemap.xml, robots.txt,
 * llms.txt and llms-full.txt. No server is needed after this step.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const ssr = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(dist, '.vite', 'manifest.json'), 'utf8'));

/* ------------------------------------------------------------------
 * AI / search crawler policy (documented in docs/SEO-AEO-GEO.md)
 *  - Search engines and AI *search/answer* crawlers: ALLOWED — they send visitors and citations.
 *  - AI *training* crawlers: ALLOWED by default, because PLAAAAY's public pages are free,
 *    promotional descriptions of free games and being known to AI models helps brand discovery.
 *    Set ALLOW_AI_TRAINING=false (env) to opt out of training while staying in AI search.
 * ------------------------------------------------------------------ */
const ALLOW_AI_TRAINING = process.env.ALLOW_AI_TRAINING !== 'false';
const SEARCH_BOTS = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'DuckDuckBot', 'Applebot'];
const TRAINING_BOTS = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];

const SITE_URL = ssr.SITE_URL;
const abs = (p) => `${SITE_URL}${p}`;

function preloadTags(urlPath) {
  const tags = [];
  // Preload the Latin Fredoka font used for headings (avoids late swap of the H1).
  const font = fs.readdirSync(path.join(dist, 'assets')).find((f) => /^fredoka-latin-wght-normal-.*\.woff2$/.test(f));
  if (font) tags.push(`<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin>`);
  // Game pages: modulepreload the game's chunk (+ its imports and CSS) so hydration isn't delayed.
  const m = urlPath.match(/^\/games\/([a-z0-9-]+)\/$/);
  if (m) {
    const key = `src/games/defs/${m[1]}.tsx`;
    const seen = new Set();
    const walk = (k) => {
      const e = manifest[k];
      if (!e || seen.has(k)) return;
      seen.add(k);
      if (!e.isEntry) tags.push(`<link rel="modulepreload" href="/${e.file}">`);
      (e.css || []).forEach((c) => tags.push(`<link rel="stylesheet" href="/${c}">`));
      (e.imports || []).forEach(walk);
    };
    walk(key);
  }
  return [...new Set(tags)].join('\n    ');
}

function writePage(urlPath, html, head) {
  const doc = template.replace('<!--app-head-->', `${head}\n    ${preloadTags(urlPath)}`).replace('<!--app-html-->', html).replace('<!--app-path-->', urlPath);
  const out = urlPath === '/__404__/' ? path.join(dist, '404.html') : path.join(dist, urlPath, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, doc);
}

const paths = ssr.allPaths();
const dupes = paths.filter((p, i) => paths.indexOf(p) !== i);
if (dupes.length) throw new Error(`Duplicate routes: ${dupes.join(', ')}`);

for (const p of paths) {
  const { html, head, status } = await ssr.render(p);
  if (status !== 200) throw new Error(`Route ${p} resolved to ${status}`);
  writePage(p, html, head);
}
{
  const { html, head } = await ssr.render('/__404__/');
  writePage('/__404__/', html, head);
}
console.log(`Prerendered ${paths.length} pages + 404.html`);

/* ---------------- sitemap.xml ---------------- */
const lastmodFor = (p) => {
  const m = p.match(/^\/games\/([a-z0-9-]+)\/$/);
  if (m) return ssr.GAMES.find((g) => g.slug === m[1])?.added ?? ssr.SITE.launchDate;
  const gm = p.match(/^\/guides\/([a-z0-9-]+)\/$/);
  if (gm) return ssr.GUIDES.find((g) => g.slug === gm[1])?.updated ?? ssr.SITE.launchDate;
  return '2026-12-05';
};
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${lastmodFor(p)}</lastmod></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

/* ---------------- robots.txt ---------------- */
const robots = [
  `# robots.txt for ${ssr.SITE.name}`,
  '# Search engines and AI search/answer crawlers are welcome.',
  ...SEARCH_BOTS.flatMap((b) => [`User-agent: ${b}`, 'Allow: /', '']),
  ALLOW_AI_TRAINING
    ? '# AI model-training crawlers: allowed (public game descriptions only; see docs/SEO-AEO-GEO.md).'
    : '# AI model-training crawlers: opted out. AI search crawlers above remain allowed.',
  ...TRAINING_BOTS.flatMap((b) => [`User-agent: ${b}`, ALLOW_AI_TRAINING ? 'Allow: /' : 'Disallow: /', '']),
  '# Everyone else',
  'User-agent: *',
  'Allow: /',
  '# Search-result URLs with query strings duplicate /games/ — keep crawlers on canonical pages.',
  'Disallow: /*?',
  '',
  `Sitemap: ${abs('/sitemap.xml')}`,
  '',
].join('\n');
fs.writeFileSync(path.join(dist, 'robots.txt'), robots);

/* ---------------- llms.txt / llms-full.txt ---------------- */
const games = ssr.GAMES;
const cats = ssr.CATEGORIES;
const llms = [
  `# ${ssr.SITE.name}`,
  '',
  `> ${ssr.SITE.description}`,
  '',
  `${ssr.SITE.name} (spelled P-L-A-A-A-A-Y, with four A's) is a free website of ${games.length} original single-player browser games. Every game runs entirely in the web browser on phones, tablets and computers. There are no downloads, no accounts and no registration; best scores are stored only in the player's own browser (localStorage). The site may be supported by clearly labelled advertising.`,
  '',
  '## Key facts',
  `- Number of games: ${games.length}, across ${cats.length} categories`,
  '- Price: free',
  '- Platform: any modern web browser (touch, mouse and keyboard)',
  '- Accounts: none; no personal data is collected by the games',
  '- Content: original game designs; puzzles and questions are generated and validated in code',
  '',
  '## Categories',
  ...cats.map((c) => `- [${c.name}](${abs(ssr.categoryPath(c.slug))}): ${c.short}`),
  '',
  '## Games',
  ...cats.flatMap((c) => [
    `### ${c.name}`,
    ...ssr.gamesIn(c.slug).map((g) => `- [${g.title}](${abs(ssr.gamePath(g.slug))}): ${g.tagline} (${g.difficulty}, ${g.duration})`),
    '',
  ]),
  '## Guides',
  ...ssr.GUIDES.map((g) => `- [${g.h1.replace(/^./, (x) => x.toUpperCase())}](${abs(ssr.guidePath(g.slug))}): ${g.summary}`),
  '',
  '## Optional',
  `- [Full game descriptions and rules](${abs('/llms-full.txt')})`,
  `- [About](${abs('/about/')})`,
  `- [Privacy Policy](${abs('/privacy/')})`,
  `- [Terms and Conditions](${abs('/terms/')})`,
  '',
].join('\n');
fs.writeFileSync(path.join(dist, 'llms.txt'), llms);

const full = [`# ${ssr.SITE.name} — full game reference`, '', `> ${ssr.SITE.description}`, ''];
for (const c of cats) {
  full.push(`## ${c.name}`, '', ...c.intro, '');
  for (const g of ssr.gamesIn(c.slug)) {
    const def = await ssr.loadGame(g.slug);
    if (!def) throw new Error(`Missing game module for "${g.slug}" (src/games/defs/${g.slug}.tsx)`);
    const ct = def.content;
    full.push(
      `### ${g.title}`,
      `URL: ${abs(ssr.gamePath(g.slug))}`,
      `Category: ${c.name} · Difficulty: ${g.difficulty} · Typical length: ${g.duration}`,
      '',
      ct.intro,
      '',
      'How to play:',
      ...ct.howTo.map((s, i) => `${i + 1}. ${s}`),
      '',
      `Controls: ${ct.controls}`,
      `Scoring: ${ct.scoring}`,
      '',
    );
  }
}
fs.writeFileSync(path.join(dist, 'llms-full.txt'), full.join('\n'));
console.log('Wrote sitemap.xml, robots.txt, llms.txt, llms-full.txt');

/* ---------------- cleanup ---------------- */
fs.rmSync(path.join(dist, '.vite'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
