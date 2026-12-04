# Deploying to Hostinger (static hosting)

The production site is a folder of static files. No Node.js process, database or API is needed on the server.

1. **Build locally** (Node 18+):
   ```
   npm ci
   VITE_SITE_URL=https://www.yourdomain.com npm run build
   npm run validate
   ```
   PowerShell: `$env:VITE_SITE_URL="https://www.yourdomain.com"; npm run build; npm run validate`
2. **Upload** the *contents* of `dist/` (not the folder itself) into `public_html/` with Hostinger File Manager (upload a zip, then Extract) or FTP. Make sure the hidden file `.htaccess` is included.
3. **Enable SSL** in hPanel (free SSL) — `.htaccess` redirects HTTP → HTTPS and sends HSTS.
4. Choose www or non-www: it must match `VITE_SITE_URL`. Uncomment the www redirect in `.htaccess` if you use www.
5. Check: `https://yourdomain/robots.txt`, `/sitemap.xml`, `/llms.txt`, a game page, and a nonsense URL (should show the PLAAAAY 404 page with HTTP 404).

## What `.htaccess` does
- `ErrorDocument 404 /404.html`, `DirectoryIndex index.html`, no directory listings, `DirectorySlash` (adds the trailing slash to page URLs).
- Security headers: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, COOP, HSTS.
- Blocks hidden files (except `.well-known`) and `.map` files.
- Long-term caching for hashed `/assets/*`, revalidation for HTML.

## Updating
Rebuild and re-upload `dist/`. Old hashed asset files can be deleted from `public_html/assets` after a day.
