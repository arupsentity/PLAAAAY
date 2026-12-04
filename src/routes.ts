import { CATEGORIES, CATEGORY_MAP, categoryPath } from './games/categories';
import { GAMES, GAME_MAP, gamePath, gamesIn } from './games/catalog';
import type { CategorySlug } from './games/types';
import { GUIDES, GUIDE_MAP, guidePath } from './content/guides';
import { SITE, absUrl } from './config/site';

export type Route =
  | { kind: 'home' }
  | { kind: 'catalog' }
  | { kind: 'category'; slug: CategorySlug }
  | { kind: 'game'; slug: string }
  | { kind: 'guides' }
  | { kind: 'guide'; slug: string }
  | { kind: 'about' }
  | { kind: 'privacy' }
  | { kind: 'terms' }
  | { kind: 'notfound' };

export function resolveRoute(pathname: string): Route {
  let p = pathname.replace(/\/index\.html$/, '/');
  if (!p.endsWith('/')) p += '/';
  if (p === '/') return { kind: 'home' };
  if (p === '/games/') return { kind: 'catalog' };
  if (p === '/guides/') return { kind: 'guides' };
  if (p === '/about/') return { kind: 'about' };
  if (p === '/privacy/') return { kind: 'privacy' };
  if (p === '/terms/') return { kind: 'terms' };
  let m = p.match(/^\/games\/([a-z0-9-]+)\/$/);
  if (m && GAME_MAP[m[1]]) return { kind: 'game', slug: m[1] };
  m = p.match(/^\/category\/([a-z0-9-]+)\/$/);
  if (m && m[1] in CATEGORY_MAP) return { kind: 'category', slug: m[1] as CategorySlug };
  m = p.match(/^\/guides\/([a-z0-9-]+)\/$/);
  if (m && GUIDE_MAP[m[1]]) return { kind: 'guide', slug: m[1] };
  return { kind: 'notfound' };
}

/** Every prerendered, indexable path. */
export function allPaths(): string[] {
  return [
    '/',
    '/games/',
    ...CATEGORIES.map((c) => categoryPath(c.slug)),
    ...GAMES.map((g) => gamePath(g.slug)),
    '/guides/',
    ...GUIDES.map((g) => guidePath(g.slug)),
    '/about/',
    '/privacy/',
    '/terms/',
  ];
}

export interface PageMeta {
  title: string;
  description: string;
  path: string | null; // canonical path; null for 404
  robots?: string;
  ogType?: 'website' | 'article';
  jsonLd: object[];
}

const ORG_ID = `${absUrl('/')}#organization`;
const organization = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE.name,
  url: absUrl('/'),
  logo: { '@type': 'ImageObject', url: absUrl('/icons/icon-512.png'), width: 512, height: 512 },
});

const breadcrumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(path) })),
});

const itemList = (name: string, slugs: string[]) => ({
  '@type': 'ItemList',
  name,
  numberOfItems: slugs.length,
  itemListElement: slugs.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: absUrl(gamePath(s)), name: GAME_MAP[s]?.title })),
});

const clip = (s: string, n = 158) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);

export function getMeta(route: Route): PageMeta {
  switch (route.kind) {
    case 'home':
      return {
        title: `${SITE.name} — Free Online Games, Instantly | ${SITE.tagline}`,
        description: clip(
          `Play ${GAMES.length} free browser games on ${SITE.name}: brain teasers, puzzles, reaction tests, memory, word, number, logic, arcade and casual games. No downloads, no sign-up.`,
        ),
        path: '/',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@graph': [
              organization(),
              {
                '@type': 'WebSite',
                '@id': `${absUrl('/')}#website`,
                url: absUrl('/'),
                name: SITE.name,
                description: SITE.description,
                inLanguage: SITE.lang,
                publisher: { '@id': ORG_ID },
                potentialAction: {
                  '@type': 'SearchAction',
                  target: { '@type': 'EntryPoint', urlTemplate: `${absUrl('/games/')}?q={search_term_string}` },
                  'query-input': 'required name=search_term_string',
                },
              },
            ],
          },
        ],
      };
    case 'catalog':
      return {
        title: `All ${GAMES.length} Free Games — Search & Filter | ${SITE.name}`,
        description: clip(
          `Browse and search all ${GAMES.length} free games on ${SITE.name}. Filter by category — brain, puzzle, reaction, memory, number, word, logic, quick, casual and arcade.`,
        ),
        path: '/games/',
        jsonLd: [
          { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `All games on ${SITE.name}`, url: absUrl('/games/'), mainEntity: itemList('All games', GAMES.map((g) => g.slug)) },
          breadcrumbs([['Home', '/'], ['All games', '/games/']]),
        ],
      };
    case 'category': {
      const c = CATEGORY_MAP[route.slug];
      const list = gamesIn(route.slug).map((g) => g.slug);
      return {
        title: c.title,
        description: clip(c.description),
        path: categoryPath(c.slug),
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: c.name,
            description: c.description,
            url: absUrl(categoryPath(c.slug)),
            isPartOf: { '@type': 'WebSite', name: SITE.name, url: absUrl('/') },
            mainEntity: itemList(c.name, list),
          },
          breadcrumbs([['Home', '/'], ['All games', '/games/'], [c.name, categoryPath(c.slug)]]),
        ],
      };
    }
    case 'game': {
      const g = GAME_MAP[route.slug];
      const c = CATEGORY_MAP[g.category];
      return {
        title: `${g.title} — Play Free Online | ${SITE.name}`,
        description: clip(`${g.tagline} Free to play in your browser, no download or sign-up.`),
        path: gamePath(g.slug),
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'VideoGame',
            name: g.title,
            description: g.tagline,
            url: absUrl(gamePath(g.slug)),
            genre: c.name.replace(/ Games$/, ''),
            gamePlatform: 'Web browser',
            applicationCategory: 'Game',
            operatingSystem: 'Any (modern web browser)',
            playMode: 'SinglePlayer',
            isAccessibleForFree: true,
            inLanguage: SITE.lang,
            keywords: g.tags.join(', '),
            image: absUrl('/og-image.png'),
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
            publisher: { '@type': 'Organization', name: SITE.name, url: absUrl('/') },
          },
          breadcrumbs([['Home', '/'], [c.name, categoryPath(c.slug)], [g.title, gamePath(g.slug)]]),
        ],
      };
    }
    case 'guides':
      return {
        title: `Game Guides — Find the Right Game Fast | ${SITE.name}`,
        description: clip(`Short, practical guides to the games on ${SITE.name}: brain games, memory games, reaction tests, number puzzles, quick break games and more.`),
        path: '/guides/',
        jsonLd: [breadcrumbs([['Home', '/'], ['Guides', '/guides/']])],
      };
    case 'guide': {
      const g = GUIDE_MAP[route.slug];
      const slugs = g.sections.flatMap((s) => s.games);
      return {
        title: g.title,
        description: clip(g.description),
        path: guidePath(g.slug),
        ogType: 'article',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: g.h1,
            description: g.description,
            url: absUrl(guidePath(g.slug)),
            datePublished: g.updated,
            dateModified: g.updated,
            inLanguage: SITE.lang,
            author: { '@type': 'Organization', name: SITE.name, url: absUrl('/') },
            publisher: organization(),
            image: absUrl('/og-image.png'),
            mainEntityOfPage: absUrl(guidePath(g.slug)),
            about: itemList(g.h1, slugs),
          },
          breadcrumbs([['Home', '/'], ['Guides', '/guides/'], [g.h1, guidePath(g.slug)]]),
        ],
      };
    }
    case 'about':
      return {
        title: `About ${SITE.name} — Free Browser Games, No Sign-up`,
        description: clip(`What ${SITE.name} is, how the games are made, how scores work and how the site is funded. Free browser games with no downloads or accounts.`),
        path: '/about/',
        jsonLd: [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: `About ${SITE.name}`, url: absUrl('/about/'), publisher: organization() }],
      };
    case 'privacy':
      return {
        title: `Privacy Policy | ${SITE.name}`,
        description: clip(`How ${SITE.name} handles data: no accounts, scores stored only on your device, and how advertising and optional analytics may use cookies.`),
        path: '/privacy/',
        jsonLd: [],
      };
    case 'terms':
      return {
        title: `Terms and Conditions | ${SITE.name}`,
        description: clip(`The terms for using ${SITE.name}, a free browser games website: acceptable use, intellectual property, advertising and disclaimers.`),
        path: '/terms/',
        jsonLd: [],
      };
    case 'notfound':
    default:
      return {
        title: `Page not found | ${SITE.name}`,
        description: 'This page does not exist. Find something to play from the full list of games.',
        path: null,
        robots: 'noindex, follow',
        jsonLd: [],
      };
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Head tags for prerendering. */
export function renderHead(meta: PageMeta): string {
  const url = meta.path ? absUrl(meta.path) : null;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}">`,
    `<meta name="robots" content="${meta.robots ?? 'index, follow, max-image-preview:large'}">`,
    url ? `<link rel="canonical" href="${url}">` : '',
    `<meta property="og:site_name" content="${SITE.name}">`,
    `<meta property="og:type" content="${meta.ogType ?? 'website'}">`,
    `<meta property="og:title" content="${esc(meta.title)}">`,
    `<meta property="og:description" content="${esc(meta.description)}">`,
    url ? `<meta property="og:url" content="${url}">` : '',
    `<meta property="og:image" content="${absUrl('/og-image.png')}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${SITE.name} logo">`,
    `<meta property="og:locale" content="${SITE.locale}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...meta.jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ];
  return tags.filter(Boolean).join('\n    ');
}

/** Client-side head update after navigation (crawlers get the prerendered head). */
export function applyHead(meta: PageMeta): void {
  document.title = meta.title;
  const set = (sel: string, attr: string, val: string | null) => {
    const el = document.head.querySelector(sel);
    if (el && val !== null) el.setAttribute(attr, val);
  };
  const url = meta.path ? absUrl(meta.path) : null;
  set('meta[name="description"]', 'content', meta.description);
  set('meta[name="robots"]', 'content', meta.robots ?? 'index, follow, max-image-preview:large');
  set('link[rel="canonical"]', 'href', url);
  set('meta[property="og:title"]', 'content', meta.title);
  set('meta[property="og:description"]', 'content', meta.description);
  set('meta[property="og:url"]', 'content', url);
}
