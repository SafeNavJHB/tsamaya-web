# Tsamaya website

The public website for **Tsamaya — Go well.** It's a plain static site: HTML, CSS
and a little JavaScript, assembled by a small Node script with **no dependencies**
(nothing to `npm install`). That means it builds anywhere Node runs, hosts anywhere
that can serve files, and can't break from a bad package update.

```
tsamaya-web/  (this repo — site lives at the root)
├── build.mjs            ← the build (run this; writes ./dist)
├── serve.mjs            ← local preview server
├── site.config.mjs      ← EDIT HERE: name, links, bank details, colours, canonical URLs
├── scripts/
│   ├── fetch-stats.mjs   ← pulls live coverage figures from Supabase
│   ├── sync-metro-bounds.mjs ← copies the app's metro bounding boxes over
│   ├── sync-hotspots.mjs ← reads the live hijacking / smash-and-grab hotspots, labelled by road
│   ├── make-coverage-shapes.py ← dissolves each metro's live risk zones into one outline
│   ├── make-land-outline.py  ← regenerates the country outline (run once, ever)
│   ├── optimise-images.mjs ← screenshots → AVIF/WebP/JPEG at three widths
│   ├── check-seo.mjs     ← guards the SEO invariants (runs in CI, gates deploy)
│   ├── check-hotspots.mjs ← tries sync-hotspots.mjs offline against made-up answers
│   ├── check-track.mjs   ← runs the live-trip page's script against stubbed answers (runs in CI, gates deploy)
│   └── indexnow.mjs      ← tells Bing which pages changed after each deploy (runs in CI)
├── src/
│   ├── layout.mjs        ← the shared page shell (header + footer + meta + JSON-LD)
│   ├── seo.mjs           ← structured data (Organization, app, FAQ, breadcrumbs)
│   ├── charts.mjs        ← the data visualisations
│   ├── map.mjs           ← the coverage map (South Africa, with the metros on it)
│   ├── components.mjs    ← logo, icons, phone frames, <picture> helper
│   ├── shots.mjs         ← the real app screenshots used on the demo page
│   ├── data/
│   │   ├── stats.json    ← LIVE FIGURES (generated — do not hand-edit)
│   │   ├── metro-bounds.json ← metro bounding boxes (generated — do not hand-edit)
│   │   ├── metro-shapes.json ← coverage outlines (generated — do not hand-edit)
│   │   ├── hotspots.json ← hotspot points, road-only labels (generated — do not hand-edit)
│   │   ├── za-land.json  ← the country outline (generated — do not hand-edit)
│   │   └── metros.mjs    ← per-metro editorial copy for the landing pages
│   ├── facts.mjs         ← what the app does, once: feeds the home grid, the app's JSON-LD and llms.txt
│   ├── llms.mjs          ← writes /llms.txt, the site's facts in one Markdown file for AI assistants
│   └── pages/*.mjs       ← one file per page; metros.mjs emits one page per metro plus the coverage index
├── public/               ← static assets copied as-is (styles.css, app.js, fonts, images)
└── dist/                 ← the built site (created by build.mjs; safe to delete)
```

## Pages

Home · How it works · See it (demo) · **Coverage** · Technical · About · Sponsor & Donate · Contact,
plus a landing page per metro (`/johannesburg.html`, `/cape-town.html`, …) generated
from `src/data/metros.mjs`.

**Flight apps.** Tsamaya's apps for pilots have their own corner of the site: the hub
`/flight.html`, a landing page per app (`/logbook2.html`, `/shortfinals.html`) and each
app's privacy policy, terms and support page. They wear a pilot header, menu, footer and
preview image instead of the driving ones. All of it is driven by `src/flight.mjs`: add an
app there. Never rename an app's legal page, because the App Store and Google Play link to
it and GitHub Pages cannot redirect.

## The two rules that keep this site honest

**1. Figures are never typed by hand.** Every coverage number on the site comes from
`src/data/stats.json`, which is generated from the live database. Refresh it with:

```bash
npm run stats
```

```bash
npm run hotspots
```

Then eyeball the diff and commit the JSON. The site build itself never touches the
network, so it still works offline and in CI without secrets.

The same goes for the **shapes on the coverage map**. Each metro is drawn as its own
risk zones dissolved into a single outline, straight from the live database, so the
map is the coverage rather than a picture of it. Refresh the shapes, and the
service-area boxes they are filtered against, in the same sitting as the figures:

```bash
npm run bounds
```

```bash
npm run shapes
```

`bounds` copies each metro's service-area box out of `src/constants/cities.ts` in the
app repo. `shapes` needs Python with shapely (it defaults to the pipeline's virtualenv;
set `PYTHON` to point elsewhere) and Supabase credentials in the environment, the same
ones `npm run stats` uses.

Forgetting either is loud rather than silent: the build throws if a metro has published
zone counts and no shape, rather than quietly leaving it off the map.

**2. Metro pages never name a suburb as dangerous.** The risk data is at census
sub-place granularity, and the highest band is overwhelmingly townships and informal
settlements. Showing a driver a risk overlay for the road ahead is the product;
publishing a permanent, indexable list of those place names is a redline map. The
metro pages carry counts, band distributions, roads and driving context — never a
list of neighbourhoods. See the editorial note at the top of `src/data/metros.mjs`.
`npm run check` fails when a sentence on any page gives a rating beside a township or
suburb it knows (check 10c in `scripts/check-seo.mjs`): add a new metro's names there.

The **hotspot markers** on the metro maps follow the same rule. They are the app's own
live list of reported hijacking and smash-and-grab spots, read by `npm run hotspots`
with the same two variables as `npm run stats`. The app's names carry a locality
("..., Philippi"); the site labels each hotspot by its road only. The script strips
place names, takes hand-written labels for the few that need one (`LABELS` in
`scripts/sync-hotspots.mjs`), and refuses to write a label that still names a place, or
any label it has not published before until a person has added it to `LABELS`. A spot
added in the web admin or from a driver's report has no city in the database, so the
script finds its metro from where it is. After changing it, run
`npm run check:hotspots` (offline). Run the sync
with the figures, then commit `src/data/hotspots.json`: the hotspot page prints the day
the list was read. Hotspots are awareness only: the copy says so, as the app does, and
they never feed a figure.

## Before you push

```bash
npm run build && npm run check
```

`npm run check` fails the build if the sitemap and the page canonicals disagree, if a
page has no structured data, if two pages share a title, if an image is referenced but
missing, or if the token-bearing live-trip page loses its `noindex`. The same check
runs in CI and blocks the deploy — every one of those rules exists because something
was actually broken in production.

After any change to the live-trip page (`src/pages/track.mjs`), also run:

```bash
npm run check:track
```

It runs that page's own script offline against stubbed answers and reads what a watcher
would read: a lost request is never "Drive over", an old position is never called live, a
stopped share leaves no position on the page, and the words and the Google Maps link
survive a map that cannot load. It runs in CI and blocks the deploy too, because someone
may be following an SOS link on that page.

## Build it locally

Build the site into `dist/`:

```bash
node build.mjs
```

Preview it in a browser (then open http://localhost:4321):

```bash
node serve.mjs
```

Or do both at once:

```bash
npm run dev
```

## Put it online (GitHub Pages — automatic)

The site auto-builds and deploys whenever you push a change under this repo.
The workflow lives at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

**One-time setup** (only needed once, in the GitHub web UI):

1. Push this repo to GitHub.
2. In the repo, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.

That's it. From then on, every push that changes the website rebuilds and
redeploys it. The live URL appears in **Settings → Pages** (it'll look like
`https://<your-username>.github.io/<repo>/`).

## Add your domain (when you've registered one)

The site is built to work at **any** address — a root domain, a `github.io`
sub-path, or a folder on another host — because every internal link is relative.
When you register a domain:

1. Create a file `public/CNAME` containing just the bare host, e.g.
   `tsamayaapp.co.za` (one line, no `https://`).
2. In `site.config.mjs`, set `domain: 'https://tsamayaapp.co.za'` (used for canonical
   tags and social previews).
3. At your domain registrar, point the domain at GitHub Pages (a `CNAME` record
   to `<your-username>.github.io`, or the four Pages `A` records for an apex
   domain — GitHub's Pages settings page shows the exact values).
4. Push. Done.

## Host it somewhere else instead

`dist/` is just static files. To use any other host (Netlify, Vercel, Cloudflare
Pages, cPanel, a VPS, an S3 bucket): run `node build.mjs` and upload the contents
of `dist/`. No server-side code, no database, no build server required.

## Editing content

- **Text, links, bank details, stats:** `site.config.mjs` (most things live here).
- **A whole page's copy:** the matching file in `src/pages/`.
- **Colours / styling:** CSS variables at the top of `public/styles.css`.
- **App screenshots:** drop PNGs in `public/img/screens/` and list them in
  `src/shots.mjs`. To add a screen recording, set `shots.video` there too.

See [`BUILD_NOTES.md`](./BUILD_NOTES.md) for how the screenshots were captured and
for app bugs noted along the way.

### Getting around a long page

Every page with three or more sections gets an "On this page" bar (it slides in under the
header once the reader scrolls) and a back-to-top button. The chips are built at build
time from each top-level `<section id>` that has an `<h2>` and a kick line, labelled with
the kick (`src/layout.mjs`, `jumpItems`), so a new section appears in the bar with no extra
work. A page can pass `jump: false` for none, or `jump: [[id, label], ...]` to name its
own (the home page does). Anything sticky on a page with the bar must clear it: use
`var(--jump-h)` (see the end of `public/styles.css`). Test scroll behaviour in a real
browser window: a hidden or zero-size pane does not run animation frames.

### Onboarding a new metro onto the site

Three edits, in this order:

1. `npm run stats` — pulls the new metro's zone counts out of the live database.
2. `npm run bounds` — copies its service-area box across from the app.
3. `npm run shapes` — dissolves its zones into the outline the map draws.
4. Add its entry to `src/data/metros.mjs` (intro, driving context, FAQs). That file
   is what turns a row of numbers into a page, and it is the only part written by hand.

Then `npm run build && npm run check`. The metro gets a landing page, a card on the
coverage page, a block on the map and a footer link, all at once.

Then `npm run check:facts`, which compares the site with the app repo and the store
listings. Run it on the day a new app version goes live too: it fails until
`AVAILABILITY` in `src/facts.mjs` names the version the stores serve. The stores do not update themselves: it fails until the Play listing names
the new place. It is not a deploy gate, and a Play listing edit is a review
submission, so time it around any release in review. The full release checklist is in
`docs/audits/2026-11-05-seo-geo-audit.md`.

If its label lands on top of a neighbour's on the map, give it an entry in `LABELS` at
the top of `src/map.mjs`. Nothing checks label collisions for you.

### The country outline

`src/data/za-land.json` is the coastline, the provincial borders and the hole where
Lesotho is. It is generated from the StatsSA census sub-place layer that the risk
pipeline already downloads, by dissolving 22 196 sub-places into nine provinces:

```bash
~/Projects/SafeNav/pipeline/.venv/bin/python scripts/make-land-outline.py
```

You will almost certainly never run it. Borders do not move, the output is committed,
and it needs geopandas plus the pipeline checkout — none of which the site build knows
anything about.
