/**
 * Site-wide settings.
 *
 * SITE_URL: the production origin used for canonical URLs, sitemap, structured data and llms.txt.
 * It is a PLACEHOLDER until the real domain is confirmed — set VITE_SITE_URL at build time, e.g.
 *   VITE_SITE_URL=https://www.your-domain.com npm run build
 */
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL || 'https://www.plaaaay.com').replace(/\/+$/, '');

export const SITE = {
  name: 'PLAAAAY',
  tagline: 'Play first. Ask questions later.',
  description:
    'PLAAAAY is a free browser games destination: 100 quick, original games across brain, puzzle, reaction, memory, number, word, logic, arcade and casual categories. No downloads, no sign-up — just open and play.',
  locale: 'en_GB',
  lang: 'en-GB',
  themeColor: '#17133A',
  /** Contact address for the About/Privacy pages. PLACEHOLDER — replace before launch. */
  contactEmail: 'hello@example.com',
  launchDate: '2026-12-01',
};

export const absUrl = (path: string): string => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
