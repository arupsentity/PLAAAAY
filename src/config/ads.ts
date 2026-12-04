/**
 * Google AdSense configuration.
 *
 * Ads are OFF until you add real details from your AdSense account:
 *  1. Set VITE_ADSENSE_CLIENT (e.g. "ca-pub-0000000000000000") — never commit a made-up ID.
 *  2. Optionally set slot IDs below (or via env vars) for each placement.
 *  3. Update the Content-Security-Policy in public/.htaccess (see docs/ADSENSE.md).
 *  4. Add public/ads.txt with the line Google gives you (see docs/ads.txt.example).
 *
 * When disabled, <AdSlot/> renders nothing (or a neutral placeholder if VITE_AD_PLACEHOLDERS=1,
 * useful for reviewing layout).
 */
export const ADSENSE_CLIENT: string = import.meta.env.VITE_ADSENSE_CLIENT || '';

export const AD_SLOTS = {
  homeMid: import.meta.env.VITE_AD_SLOT_HOME || '',
  categoryMid: import.meta.env.VITE_AD_SLOT_CATEGORY || '',
  gameBelow: import.meta.env.VITE_AD_SLOT_GAME || '',
  contentBottom: import.meta.env.VITE_AD_SLOT_CONTENT || '',
} as const;

export type AdPlacement = keyof typeof AD_SLOTS;

export const ADS_ENABLED = /^ca-pub-\d{10,20}$/.test(ADSENSE_CLIENT);
export const SHOW_AD_PLACEHOLDERS = !ADS_ENABLED && import.meta.env.VITE_AD_PLACEHOLDERS === '1';
