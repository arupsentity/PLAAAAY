# Deploying to Hostinger (static hosting)

The production site is a folder of static files. No Node.js process, database or API is needed on the server.

1. **Build locally** (Node 18+):
   ```
   npm ci
   VITE_SITE_URL=https://plaaaay.online npm run build
   npm run validate
   ```
   PowerShell:
   ```powershell
   $env:VITE_SITE_URL="https://plaaaay.online"
   npm run build
   npm run validate
   ```
2. **Upload** the *contents* of `dist/` (not the folder itself) into `public_html/` with Hostinger File Manager (upload a zip, then Extract) or FTP. Make sure the hidden file `.htaccess` is included.
3. **Enable SSL** in hPanel (free SSL). The `.htaccess` redirects HTTP to HTTPS and redirects `www.plaaaay.online` to `plaaaay.online`.
4. The canonical host is **https://plaaaay.online**. Do not build with a www URL.
5. Check: `https://plaaaay.online/robots.txt`, `/sitemap.xml`, `/llms.txt`, a game page, and a nonsense URL (should show the PLAAAAY 404 page with HTTP 404).

## Google Search Console

1. Add `plaaaay.online` as a **Domain property** in Google Search Console.
2. Copy the TXT verification record Google provides and add it to the domain's DNS zone. Do not guess or reuse a token.
3. Wait for DNS propagation, then click **Verify** in Search Console.
4. Submit the sitemap URL: `https://plaaaay.online/sitemap.xml`.
5. Use URL Inspection on the homepage and a few game pages after the new build is live.

## Google Analytics 4

Analytics is optional and disabled until a real measurement ID is supplied. Create a GA4 property and web data stream, then build with `VITE_GA_ID=G-XXXXXXXXXX`. Do not put a made-up ID in the repository. Update the Content-Security-Policy as described in `docs/ANALYTICS.md` and configure consent where required.

## What `.htaccess` does

- `ErrorDocument 404 /404.html`, `DirectoryIndex index.html`, no directory listings, `DirectorySlash` (adds the trailing slash to page URLs).
- Redirects HTTP to HTTPS and www to the canonical non-www host.
- Security headers: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, COOP, HSTS.
- Blocks hidden files (except `.well-known`) and `.map` files.
- Long-term caching for hashed `/assets/*`, revalidation for HTML.

## Updating

Rebuild and re-upload `dist/`. Old hashed asset files can be deleted from `public_html/assets` after a day.
