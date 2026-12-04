# Google AdSense integration

PLAAAAY is built to be advertising-supported, but **no publisher ID is included and AdSense approval has not been obtained**. Ads stay switched off until you add your own details.

## Placements (component `src/components/AdSlot.tsx`)

| Placement key | Where | Notes |
|---|---|---|
| `homeMid` | Homepage, between "Popular picks" and "Fresh on PLAAAAY" | Between content sections |
| `categoryMid` | Category pages, after the game grid, before the intro text | |
| `gameBelow` | Game pages, **below** the game shell | Never inside the play area |
| `contentBottom` | Bottom of game pages and after the first guide section | |

Every slot is labelled "Advertisement", sits outside the game stage, reserves `min-height: 280px` once enabled (limits layout shift) and is never styled like a game control. No ads are shown mid-game, no interstitials, no incentives to click.

## Activate

1. Get approved by AdSense for your real domain.
2. Build with your publisher ID (and optional slot IDs):
   ```
   VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX \
   VITE_AD_SLOT_HOME=1234567890 VITE_AD_SLOT_CATEGORY=... VITE_AD_SLOT_GAME=... VITE_AD_SLOT_CONTENT=... \
   npm run build
   ```
   On Windows PowerShell: `$env:VITE_ADSENSE_CLIENT="ca-pub-..."; npm run build`.
   Without slot IDs, AdSense's auto-sized responsive units are used.
3. Copy `docs/ads.txt.example` to `public/ads.txt` and paste the exact line from your AdSense account.
4. Replace the `Content-Security-Policy` line in `public/.htaccess` with:
   ```
   Header always set Content-Security-Policy "default-src 'self'; script-src 'self' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://*.gstatic.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://*.googlesyndication.com https://*.google.com https://*.doubleclick.net https://*.adtrafficquality.google https://fundingchoicesmessages.google.com; frame-src https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://fundingchoicesmessages.google.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests"
   ```
   (Google adjusts its domains over time — check the browser console for CSP violations after enabling and add any that are reported.)
5. **Consent:** for visitors in the EEA, UK and Switzerland, Google requires a certified consent management platform (CMP) — e.g. Google's own "Privacy & messaging" in AdSense. Enable it before serving personalised ads.

To preview the layout of ad positions without ads, build with `VITE_AD_PLACEHOLDERS=1` (shows neutral dashed boxes). Do not deploy that build.
