# SEO, AEO and GEO implementation

## Rendering
- Every indexable route is **prerendered to static HTML** at build time (`scripts/prerender.mjs`) using React server rendering: home, `/games/`, 10 category pages, 100 game pages, guides, About, Privacy, Terms, and `404.html`.
- Game pages contain the full text (what it is, how to play, controls, scoring, why it's interesting, tips, related games) in the HTML; JavaScript is only needed to *play*.
- The client hydrates the prerendered HTML and handles later navigation without full reloads; links are real `<a href>` elements.

## On-page
- Unique `<title>` and meta description per page (checked by `npm run validate`), one `<h1>`, logical H2/H3.
- Canonical URL on every indexable page, trailing-slash directory URLs (`/games/snake-rush/`).
- Open Graph + Twitter card tags, `og-image.png` 1200×630.
- Breadcrumbs on every inner page (visible + `BreadcrumbList` JSON-LD).
- Internal linking: category ↔ game, related games (same category + shared tags), guides → games, footer links to all categories and guides.

## Structured data (JSON-LD)
| Page | Types |
|---|---|
| Home | `Organization`, `WebSite` with `SearchAction` (→ `/games/?q=`) |
| All games / categories | `CollectionPage` + `ItemList`, `BreadcrumbList` |
| Game | `VideoGame` (free, web browser, single-player, publisher) + `BreadcrumbList` |
| Guides | `Article` + `ItemList`, `BreadcrumbList` |
| About | `AboutPage` |
No ratings, review counts or player numbers are marked up — none exist, so none are claimed.

## Technical files
- `sitemap.xml` — every indexable URL with `lastmod`; generated from the same route list as the pages.
- `robots.txt` — explicit groups per crawler + `Sitemap:` line. Query-string URLs (`/*?`) are disallowed because they duplicate `/games/`.
- `404.html` — real 404 status via `ErrorDocument 404` in `.htaccess`, `noindex`.
- `llms.txt` — concise Markdown summary of PLAAAAY, key facts, categories, every game, and guides. `llms-full.txt` — complete rules/scoring for every game.
- All four discovery files are generated into the production output directory `dist/` by `npm run build`.

## Crawler decisions (`scripts/prerender.mjs`)
| Crawler | Operator / purpose | Decision |
|---|---|---|
| Googlebot | Google Search (incl. AI Overviews) | Allow |
| Bingbot | Bing Search (also powers Copilot answers) | Allow |
| OAI-SearchBot | ChatGPT search index | Allow |
| ChatGPT-User | Fetches pages when a ChatGPT user asks | Allow |
| Claude-SearchBot | Claude search index | Allow |
| Claude-User | Fetches pages when a Claude user asks | Allow |
| PerplexityBot / Perplexity-User | Perplexity index / user fetches | Allow |
| DuckDuckBot, Applebot | Search | Allow |
| GPTBot | OpenAI **model training** | Allow by default* |
| ClaudeBot | Anthropic **model training** | Allow by default* |
| Google-Extended | Use of content for Gemini **training/grounding** (does *not* affect Google Search) | Allow by default* |
| Applebot-Extended, CCBot | Training datasets | Allow by default* |

\*Rationale: the public pages are promotional descriptions of free games; being known to AI models supports brand discovery. To opt out of training while staying visible in AI search, build with `ALLOW_AI_TRAINING=false`, which switches only the training crawlers to `Disallow: /`.

Nothing here can guarantee rankings, indexing or AI citations — it provides the technical foundation.

## After launch
1. Confirm the canonical origin is `https://plaaaay.online` and rebuild if the domain changes.
2. Submit `https://plaaaay.online/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
3. Use the Rich Results Test / Schema Markup Validator on a game page.
