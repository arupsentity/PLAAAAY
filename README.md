# PLAAAAY

**Play first. Ask questions later.**
PLAAAAY (P-L-A-A-A-A-Y) is a static, frontend-only website of 100 original browser games. No backend, no database, no accounts, no paid APIs. It builds to plain HTML/CSS/JS that can be uploaded to any static host, including Hostinger `public_html`.

## Quick start
```
npm install
npm run dev          # local development at http://localhost:5173
npm run build        # typecheck + client build + SSR bundle + static prerender → dist/
npm run validate     # SEO/integrity checks on dist/
npm run preview      # serve dist/ at http://localhost:4173
npm run brand        # regenerate all logo SVG/PNG assets and icons
```

## Configuration (all optional, set at build time)
| Variable | Purpose |
|---|---|
| `VITE_SITE_URL` | Production origin for canonicals, sitemap, JSON-LD, llms.txt. **Defaults to the placeholder `https://www.plaaaay.com` — set your real domain.** |
| `VITE_ADSENSE_CLIENT`, `VITE_AD_SLOT_*` | AdSense — see `docs/ADSENSE.md`. Off when empty. |
| `VITE_AD_PLACEHOLDERS=1` | Show dashed ad placeholders for layout review (don't deploy). |
| `VITE_GA_ID` / `VITE_GTM_ID` | Optional analytics — see `docs/ANALYTICS.md`. |
| `ALLOW_AI_TRAINING=false` | Opt AI training crawlers out in robots.txt (search crawlers stay allowed). |

Also replace the placeholder contact address in `src/config/site.ts` (`contactEmail`).

## Project structure
```
brand/                 Logo concepts, final SVG/PNG exports, brand guide
docs/                  Brand, AdSense, analytics, SEO/AEO/GEO, Hostinger deployment
public/                Static files copied to dist (favicon, icons, og-image, .htaccess, manifest)
scripts/
  export-brand.ts      Generates logo assets from src/brand/geometry.ts
  prerender.mjs        Static HTML for every route + sitemap.xml, robots.txt, llms.txt, llms-full.txt
  validate-dist.mjs    Post-build checks (titles, descriptions, canonicals, H1s, links, sitemap, robots, JSON-LD)
src/
  brand/geometry.ts    Single source of truth for the logo
  config/              site, ads, analytics settings
  components/          Header, Footer, Logo, GameCard, CardArt, CategoryCard, GameShell, AdSlot, Breadcrumbs, Icon
  content/guides.ts    Supporting guide pages
  games/
    types.ts           Game contracts (GameMeta, GameDef, GameProps…)
    categories.ts      10 categories with copy and colours
    catalog/           Per-category listing metadata (merged in catalog/index.ts)
    defs/<slug>.tsx    One lazily-loaded module per game (component + page content)
    logic/             Pure generators/solvers used by games
    kit/               Shared game UI, hooks, canvas stage, RNG
    data/              Word lists (only loaded by word games)
  pages/               Home, Catalog, Category, Game, Guides, About/Privacy/Terms/404
  router.tsx, routes.ts  Tiny client router + route → metadata/JSON-LD
```

## Adding a game
1. Create `src/games/defs/<slug>.tsx` exporting `defineGame({ Component, scoreOrder, content })`. The component starts on mount and calls `onFinish(result)` once.
2. Add its `GameMeta` entry to the right `src/games/catalog/<category>.ts`.
3. `npm run build && npm run validate` — the page, sitemap entry, llms.txt line and structured data are generated automatically.

See `docs/DEPLOY-HOSTINGER.md` to publish.
