/**
 * Optional analytics (Google Analytics 4 or Google Tag Manager).
 *
 * Disabled by default. To enable, set ONE of these at build time with your real ID:
 *   VITE_GA_ID=G-XXXXXXXXXX     (GA4)
 *   VITE_GTM_ID=GTM-XXXXXXX     (Tag Manager)
 * Then extend the CSP in public/.htaccess (see docs/ANALYTICS.md) and make sure your consent
 * banner / CMP is configured for visitors in regions that require consent.
 * The site works fully without analytics.
 */
export const GA_ID: string = import.meta.env.VITE_GA_ID || '';
export const GTM_ID: string = import.meta.env.VITE_GTM_ID || '';

export function initAnalytics(): void {
  if (typeof window === 'undefined') return;
  if (GA_ID && /^G-[A-Z0-9]+$/.test(GA_ID)) {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', GA_ID, { anonymize_ip: true });
  } else if (GTM_ID && /^GTM-[A-Z0-9]+$/.test(GTM_ID)) {
    const w = window as unknown as { dataLayer: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    document.head.appendChild(s);
  }
}

/** Fire a custom event if analytics is enabled; otherwise a no-op. */
export function trackEvent(name: string, params: Record<string, string | number> = {}): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { gtag?: (...a: unknown[]) => void; dataLayer?: unknown[] };
  if (w.gtag) w.gtag('event', name, params);
  else if (GTM_ID && w.dataLayer) w.dataLayer.push({ event: name, ...params });
}
