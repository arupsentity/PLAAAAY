# Analytics (optional)

Analytics is **off by default** and the site works fully without it. No tracking IDs are included.

- Code: `src/config/analytics.ts` (`initAnalytics()` runs after the page is idle; `trackEvent()` is a no-op unless enabled).
- Built-in events: `game_start` and `game_finish` (game slug and score — no personal data).

Enable with ONE of:
```
VITE_GA_ID=G-XXXXXXXXXX npm run build      # Google Analytics 4
VITE_GTM_ID=GTM-XXXXXXX npm run build      # Google Tag Manager
```
Then add `https://www.googletagmanager.com` to `script-src` and `https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com` to `connect-src`/`img-src` in the CSP in `public/.htaccess`, and configure consent (Consent Mode / your CMP) for regions that require it.
