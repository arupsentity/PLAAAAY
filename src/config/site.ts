/**
 * Site-wide settings.
 *
 * SITE_URL is the canonical production origin used for canonical URLs, sitemap,
 * structured data and AI-readable discovery files. Override only for previews.
 */
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL || 'https://plaaaay.online').replace(/\/+$/, '');

export const SITE = {
  name: 'PLAAAAY',
  tagline: 'Play first. Ask questions later.',
  description:
    'PLAAAAY is a free browser games destination: 100 quick, original games across brain, puzzle, reaction, memory, number, word, logic, arcade and casual categories. No downloads, no sign-up — just open and play.',
  locale: 'en_GB',
  lang: 'en-GB',
  themeColor: '#17133A',
  /** Replace with a monitored contact address before AdSense application. */
  contactEmail: 'connect@ensual.in',
  launchDate: '2026-12-01',
};

export const absUrl = (path: string): string => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
