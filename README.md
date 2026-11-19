# OK Shoots portfolio

A static site: no framework, no build step, no database. Open the files, edit them, upload the folder. Total weight on first load is about 120 KB compressed (including the font) before you add footage.

## 1. Preview it on your computer

The scripts are ES modules, which browsers refuse to run from a double-clicked file. Serve the folder instead:

    cd okshoots-site
    python3 -m http.server 8000

Then open http://localhost:8000

## 2. Put it online for free

Pick one. Both give you HTTPS and a free address with no card.

**Cloudflare Pages (recommended).** Unlimited bandwidth on the free plan, 25 MiB maximum per file, 20,000 files per site. In the Cloudflare dashboard go to Workers & Pages, create a Pages project, choose "Upload assets" and drag in the whole `okshoots-site` folder. You get a free `yourname.pages.dev` address. (Menu names move around now and then; the limits above are from Cloudflare's Pages docs.)

**GitHub Pages.** Site size up to 1 GB and a soft limit of 100 GB bandwidth a month. Put the folder in a public repository, then Settings, Pages, deploy from the main branch. `.nojekyll` is already included.

A custom domain such as okshoots.co.za is the only thing that costs money (a yearly registrar fee). It is optional. Both hosts let you attach one later.

After you know your final address, search the project for `YOUR-DOMAIN-HERE` and replace it in `index.html`, `robots.txt` and `sitemap.xml`. This fixes the Google and social-share preview links.

## 3. Your details

Top of `assets/js/main.js`, the `SITE` block: email, WhatsApp number (digits with country code), Instagram handle, YouTube and TikTok links. Empty ones simply do not show. The email is built by script, so it is not sitting in the page for scrapers.

**Brand name.** The site ships as OK Shoots. To compare Bridging Media, open the site with `?brand=bridging` on the end of the address. To switch for good, find and replace "OK Shoots" in `index.html`, change `data-text="OK SHOOTS"` on the `<h1>`, and edit the two `data-for` bio lines.

## 4. Hero reel

With no footage, the hero draws its own light streaks (WebGL, no files). When you have a reel:

    tools/optimize-media.sh hero my-reel.mov

Then on `<section class="hero" ...>` in `index.html` set:

    data-video="assets/media/hero/loop.mp4" data-poster="assets/media/hero/poster.webp"

The blue divider ("Log" and "Graded") works over your video too. Visitors see your footage flattened on the left and as delivered on the right, so make the hero clip your best graded shot.

## 5. Adding work

Every project is one `<a class="card ...">` block in `index.html`. Copy one, change the `data-` fields:

| Field | What it does |
|---|---|
| `data-slug`, `href="#/slug"` | Unique short name. Gives each project its own shareable link. |
| `data-cat` | `automotive`, `weddings`, `commercial` or `photography`. Drives the filters. |
| `data-yt` | YouTube video ID (the part after `v=`). Unlisted videos work. |
| `data-vimeo` | Vimeo video ID, as an alternative. |
| `data-src` | A self-hosted MP4, only for short pieces. |
| `data-poster` | Card image (WebP, around 1600 px wide). |
| `data-preview` | A 4-second silent loop that plays on hover. |
| `data-client`, `data-role`, `data-year`, `data-desc` | Shown in the project viewer. |

Make the preview, poster and video in one go:

    tools/optimize-media.sh card night-run.mov night-run 12

(the last number is the second to start the preview from). It prints the exact attributes to paste.

Layout classes on the card: `w-8`, `w-6`, `w-4` set the width on a 12-column grid, `r-wide` and `r-tall` set the shape of the frame, `drop` pushes a card down for the staggered look.

**Where to host the full films.** Upload them to YouTube (or Vimeo) and use the ID. That is the free option that streams properly on every connection. The site only loads the player when someone opens a project, so it costs nothing on first load. Keep MP4s in this folder to short loops under about 10 MB each.

Cards without a poster show the generated placeholder and a "Placeholder" tag, so you can see at a glance what is still unfilled.

## 6. Stills

Each frame in the Stills section is a `<button class="still">`. Make the files with:

    tools/optimize-media.sh photo shot.jpg street-01

and set `data-poster` (thumbnail) and `data-full` (large version) as printed. Add or remove buttons freely.

## 7. About photo

In the About section, replace the `<div class="ph">` with the `<img>` shown in the comment above it.

## 8. What makes it fast

- One small variable font (47 KB), preloaded. The wordmark and headings use its width axis, so no second font is needed.
- GSAP, ScrollTrigger and Lenis are included in the folder and loaded with `defer`. Nothing comes from a CDN, so there are no third-party requests.
- The generated hero renders at roughly 70% resolution, stops when scrolled off screen and when the tab is hidden, and draws one still frame for visitors who prefer reduced motion.
- Hover previews load only on first hover. On phones they play only while on screen.
- YouTube and Vimeo players load only after someone opens a project. YouTube uses the privacy-enhanced domain.
- Images use fixed aspect-ratio frames, so nothing jumps while loading.
- `_headers` gives the assets a one-year cache on Cloudflare Pages.
- Visitors with "reduce motion" switched on get no smooth scroll, no pinning and no reveals. The page is fully usable from the keyboard.

## Files

    index.html            all content
    assets/css/style.css  look and layout
    assets/js/main.js     your details + all behaviour
    assets/js/hero-gl.js  the generated hero background
    assets/js/vendor/     gsap, ScrollTrigger, Lenis
    assets/fonts/         Archivo (variable, Latin subset)
    assets/media/         your footage goes here
    tools/optimize-media.sh
