# BrainPlay Arena

Free browser puzzle site. Pure HTML, CSS and JavaScript. No backend, no build step.

## Run it on your computer
Double-click `index.html`. (Everything works from a file, but a few browsers block saving progress on `file://`. Hosting fixes that.)

## Before you publish: 2 values to replace
Use any editor with "Replace in all files" (VS Code is free).
1. `https://YOUR-SITE-URL` -> your real address, with no slash at the end (for GitHub Pages: `https://USERNAME.github.io/brainplay-arena`).
2. `CONTACT_EMAIL` -> an email address you own and check.

## Publish free on GitHub Pages (simplest)
1. Create a free account at github.com.
2. Click **+** > **New repository**. Name: `brainplay-arena`. Choose **Public**. Click **Create repository**.
3. Click **uploading an existing file**. Drag in the **contents** of this folder (not the folder itself; `index.html` must be at the top level). Click **Commit changes**.
4. Go to **Settings > Pages**. Under **Branch** choose `main` and `/ (root)`. Click **Save**.
5. After 1-2 minutes your site is at `https://USERNAME.github.io/brainplay-arena/`.

Alternative: Cloudflare Pages (Workers & Pages > Create > Pages > Connect to Git or Direct Upload, no build command, output folder `/`). All links are relative, so both work under a sub-folder.

## Custom domain later
Buy a domain, add it in GitHub **Settings > Pages > Custom domain** (or Cloudflare Pages > Custom domains), follow the DNS records shown, then replace the site URL again (step 1 above) and update `sitemap.xml` and `robots.txt`.

## Add a language or text
All interface text is in `js/i18n.js`. Page content (About, Guides...) is written in the `.html` files with `l-en` / `l-fr` blocks.

## Add a game
Create `games/<new-game>/index.html`, add a card on `index.html`, add the URL to `sitemap.xml`.

## Advertising (AdSense) - currently OFF
Hidden containers `<div class="ad-slot" hidden>` exist on the home page and below the game panel. Nothing loads from Google. Apply only after the site has real, original content and traffic; approval is decided by Google and is not guaranteed. When approved, add Google's script and remove `hidden` from the slots, and update the Privacy Policy and add a consent notice where required.

## Tests run on this version
Puzzle checker (9,000 puzzles, 0 ambiguous), daily determinism, EN/FR key parity, link check, and a real Chromium run on desktop and phone-size screens, served from a sub-folder. See the chat report for limits.
