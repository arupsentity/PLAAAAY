/**
 * Post-build SEO/integrity checks on dist/. Exits non-zero on any error.
 * Run: npm run validate   (after npm run build)
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const errors = [];
const warns = [];
const err = (m) => errors.push(m);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}
const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const urlOf = (f) => '/' + path.relative(dist, f).replace(/\\/g, '/').replace(/index\.html$/, '');

const titles = new Map();
const descs = new Map();
const internalLinks = new Set();
let jsonLdCount = 0;

for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  const url = urlOf(f);
  const is404 = url === '/404.html';
  const one = (re) => (html.match(re) || [])[1];

  const title = one(/<title>([^<]*)<\/title>/);
  const desc = one(/<meta name="description" content="([^"]*)"/);
  const canonical = one(/<link rel="canonical" href="([^"]*)"/);
  const robots = one(/<meta name="robots" content="([^"]*)"/) || '';
  const h1s = (html.match(/<h1[\s>]/g) || []).length;

  if (!title) err(`${url}: missing <title>`);
  if (!desc) err(`${url}: missing meta description`);
  if (desc && (desc.length < 70 || desc.length > 170)) warns.push(`${url}: description length ${desc.length}`);
  if (title && title.length > 75) warns.push(`${url}: title length ${title.length}`);
  if (h1s !== 1) err(`${url}: expected exactly one <h1>, found ${h1s}`);
  if (!html.includes('PLAAAAY')) err(`${url}: brand name missing`);
  if (/PLA{2,}Y|PLAPLA/.test(html.replace(/PLAAAAY/g, ''))) err(`${url}: misspelled brand name`);
  if (!/<main id="main">[\s\S]{200,}/.test(html)) err(`${url}: main content not prerendered`);

  if (is404) {
    if (!robots.includes('noindex')) err('404.html should be noindex');
  } else {
    if (robots.includes('noindex')) err(`${url}: accidental noindex`);
    if (!canonical) err(`${url}: missing canonical`);
    else if (!canonical.endsWith(url)) err(`${url}: canonical ${canonical} does not match path`);
    if (title) titles.set(title, [...(titles.get(title) || []), url]);
    if (desc) descs.set(desc, [...(descs.get(desc) || []), url]);
  }

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      if (!j['@context']) err(`${url}: JSON-LD without @context`);
      jsonLdCount++;
    } catch (e) {
      err(`${url}: invalid JSON-LD (${e.message})`);
    }
  }
  for (const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)[^"]*"/g)) internalLinks.add(m[1]);
  for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    if (!fs.existsSync(path.join(dist, m[1]))) err(`${url}: missing asset ${m[1]}`);
  }
}

for (const [t, urls] of titles) if (urls.length > 1) err(`Duplicate title "${t}" on ${urls.join(', ')}`);
for (const [d, urls] of descs) if (urls.length > 1) err(`Duplicate description on ${urls.join(', ')}`);

for (const l of internalLinks) {
  const p = l.endsWith('/') ? path.join(dist, l, 'index.html') : path.join(dist, l);
  if (!fs.existsSync(p)) err(`Broken internal link: ${l}`);
}

// sitemap ↔ files
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const origin = new URL(locs[0]).origin;
for (const loc of locs) {
  const u = new URL(loc);
  if (u.origin !== origin) err(`Sitemap mixed origin: ${loc}`);
  if (!fs.existsSync(path.join(dist, u.pathname, 'index.html'))) err(`Sitemap URL without page: ${loc}`);
}
const pages = htmlFiles.filter((f) => !f.endsWith('404.html')).length;
if (locs.length !== pages) err(`Sitemap has ${locs.length} URLs but there are ${pages} indexable pages`);
if (new Set(locs).size !== locs.length) err('Duplicate URLs in sitemap');

// robots / llms
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${origin}/sitemap.xml`)) err('robots.txt missing Sitemap line');
for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended'])
  if (!robots.includes(`User-agent: ${bot}`)) err(`robots.txt has no explicit rule for ${bot}`);
if (/User-agent: Googlebot\s+Disallow: \//.test(robots)) err('robots.txt blocks Googlebot');
for (const f of ['llms.txt', 'llms-full.txt', '404.html', '.htaccess', 'favicon.svg', 'og-image.png', 'site.webmanifest'])
  if (!fs.existsSync(path.join(dist, f))) err(`Missing ${f}`);

// no source maps / env leaks
if (files.some((f) => f.endsWith('.map'))) err('Source maps present in dist');
if (files.some((f) => /\.env/.test(path.basename(f)))) err('.env file in dist');

const gamePages = htmlFiles.filter((f) => /[\\/]games[\\/][^\\/]+[\\/]index\.html$/.test(f)).length;
console.log(`Checked ${htmlFiles.length} HTML files (${gamePages} game pages), ${locs.length} sitemap URLs, ${internalLinks.size} unique internal links, ${jsonLdCount} JSON-LD blocks.`);
if (warns.length) console.log(`Warnings (${warns.length}):\n  ` + warns.slice(0, 30).join('\n  '));
if (errors.length) {
  console.error(`\nERRORS (${errors.length}):\n  ` + errors.slice(0, 80).join('\n  '));
  process.exit(1);
}
console.log('All SEO/integrity checks passed.');
