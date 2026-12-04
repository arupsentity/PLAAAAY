# Deploying PLAAAAY to Hostinger

PLAAAAY is a static website. It does not need a Node.js server, database, or API at runtime. Node.js is only needed during deployment to build the static website.

## Option A: Hostinger GitHub-connected Node.js deployment (recommended)

If the website is connected to GitHub through Hostinger's **Node.js web app / Import Git repository** flow, use these settings:

| Setting | Value |
|---|---|
| Repository | `arupsentity/PLAAAAY` |
| Branch | `main` |
| Root directory | `./` (repository root) |
| Runtime | Node.js |
| Build Node version | Node.js 22 (Node.js 20+ is supported) |
| Package manager | `npm` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_SITE_URL=https://plaaaay.online` |

The build command runs typechecking, builds the browser files, creates the server-rendered route bundle, prerenders every page, generates the SEO/AI discovery files, and runs the integrity validator.

**Important:** Hostinger must publish the contents of `dist/` as the website root. Do not set the output directory to the repository root, `public`, or `dist/dist`. The generated files must be at the root of the published output:
- `/sitemap.xml`
- `/robots.txt`
- `/llms.txt`
- `/llms-full.txt`
- `/.htaccess`

After saving the settings, start a fresh deployment and wait for its build status to show successful. A GitHub push triggers a new deployment when Hostinger auto-deployment is enabled.

## Option B: Traditional static hosting / Advanced → Git

The older Hostinger **Advanced → Git** integration deploys repository files; it does not run the Node.js/Vite build command. It is not sufficient by itself for this project because the SEO discovery files and page HTML are generated during the build.

For this method, build the project first and upload the **contents** of `dist/` into `public_html/`. Do not upload the `dist` folder as a nested directory.

Build locally from the repository root:

```bash
npm ci
npm run build
```

PowerShell:

```powershell
npm ci
$env:VITE_SITE_URL="https://plaaaay.online"
npm run build
```

Then upload the contents of `dist/` to `public_html/` using Hostinger File Manager or FTP. Include the hidden `.htaccess` file.

## After deployment: verify these URLs

Open each URL in a browser and confirm it returns its file rather than a 404 page:

- https://plaaaay.online/robots.txt
- https://plaaaay.online/sitemap.xml
- https://plaaaay.online/llms.txt
- https://plaaaay.online/llms-full.txt

Also check the homepage, one game page, and a nonsense URL (the latter should show the PLAAAAY 404 page).

## SSL and canonical domain

Enable SSL in hPanel. The included `.htaccess` redirects HTTP to HTTPS and `www.plaaaay.online` to the canonical non-www host. The canonical origin is **https://plaaaay.online**. Do not build with a www URL.

## Google Search Console

1. Add `plaaaay.online` as a **Domain property** in Google Search Console.
2. Copy the TXT verification record Google provides and add it to the domain's DNS zone. Do not guess or reuse a token.
3. Wait for DNS propagation, then click **Verify** in Search Console.
4. Submit the sitemap URL: `https://plaaaay.online/sitemap.xml`.
5. Use URL Inspection on the homepage and a few game pages after the new build is live.

## Google Analytics 4

Analytics is optional and disabled until a real measurement ID is supplied. Create a GA4 property and web data stream, then build with `VITE_GA_ID=G-XXXXXXXXXX`. Do not put a made-up ID in the repository. Update the Content-Security-Policy as described in `docs/ANALYTICS.md` and configure consent where required.

## What `.htaccess` does

- `ErrorDocument 404 /404.html`, `DirectoryIndex index.html`, no directory listings, and `DirectorySlash`.
- Redirects HTTP to HTTPS and www to the canonical non-www host.
- Adds security headers and blocks hidden files (except `.well-known`) and source maps.
- Sets caching rules for build assets and HTML.

## Updating

Push changes to `main` and let Hostinger redeploy. The build output is regenerated on every deployment. For traditional static hosting, rebuild and re-upload the contents of `dist/`.
