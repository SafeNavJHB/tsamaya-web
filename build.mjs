#!/usr/bin/env node
// build.mjs — assembles the static Tsamaya site into dist/.
// Zero dependencies: uses only Node built-ins, so CI needs nothing but Node.
//   node build.mjs            → build into ./dist
// Every page module in src/pages/ exports a { slug, title, description, body }.

import { readdir, mkdir, rm, copyFile, writeFile, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';
import { renderPage } from './src/layout.mjs';
import { readableJoins } from './src/readable.mjs';
import { siteData, geoData } from './src/sitedata.mjs';
import { site, baseUrl, canonicalFor, timeTag } from './site.config.mjs';
import { PAGE_DATE } from './src/kit.mjs';
import { stripJs } from './scripts/strip-js.mjs';
import { llmsTxt } from './src/llms.mjs';

// The AI crawlers robots.txt names (step 5 says why). Training, search and
// on-demand fetchers alike: OpenAI, Anthropic, Perplexity, Google's Gemini
// token, Apple Intelligence, Common Crawl (which many models learn from), Meta,
// Amazon, DuckDuckGo's assistant and Mistral.
const AI_CRAWLERS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'CCBot',
  'meta-externalagent', 'Amazonbot', 'DuckAssistBot', 'MistralAI-User',
];

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const pagesDir = join(root, 'src', 'pages');
const publicDir = join(root, 'public');

// Date stamped into <lastmod>. Honours SOURCE_DATE_EPOCH so a rebuild of the same
// commit produces byte-identical output when that matters.
const buildDate = new Date(
  process.env.SOURCE_DATE_EPOCH ? Number(process.env.SOURCE_DATE_EPOCH) * 1000 : Date.now(),
)
  .toISOString()
  .slice(0, 10);

// Per-page date: the day each page's own CONTENT last changed. One date, three
// places: <lastmod>, the WebPage node's dateModified and the line a reader sees.
// The hash of every page's body is kept in src/data/lastmod.json (committed); a
// build whose body hashes differently stamps today's date and updates the file, so
// commit it with the change. It works from the committed file alone, so a CI
// checkout (one commit deep, where file dates all read the same) gives the same
// dates as a local build. A page nobody touched keeps its old date, which is the
// signal a search engine wants.
//
// Only the body counts. Hashing the whole page re-dated all of them for a footer
// link or a new stylesheet fingerprint, and a search engine stops trusting dates
// that all move together (2026-11-05 audit: 55 pages stamped within two days).
const lastmodPath = join(root, 'src', 'data', 'lastmod.json');
let lastmodStore = {};
try { lastmodStore = JSON.parse(await readFile(lastmodPath, 'utf8')); } catch {}
const lastmodNext = {};
function noteLastmod(slug, body) {
  const hash = createHash('sha256').update(body).digest('hex').slice(0, 16);
  const prev = lastmodStore[slug];
  // An entry with no basis hashed the whole page, so its hash cannot be compared.
  // Its date is the best one there is: keep it and start from this body.
  if (prev && prev.basis !== 'body') lastmodNext[slug] = { hash, basis: 'body', date: prev.date };
  else lastmodNext[slug] = prev && prev.hash === hash ? prev : { hash, basis: 'body', date: buildDate };
  return lastmodNext[slug].date;
}

// Pages that carry no "last updated" line: the legal pages and the changelog show
// their own version dates, and a date on an error or tracker page means nothing.
const UNDATED = new Set([
  '404.html', 'track.html', 't/index.html', 'updates.html', 'updates-archive.html',
  'privacy.html', 'terms.html', 'paia.html',
  'logbook2-privacy.html', 'logbook2-support.html', 'logbook2-terms.html',
  'shortfinals-privacy.html', 'shortfinals-support.html', 'shortfinals-terms.html',
  'bookaflight-privacy.html', 'bookaflight-support.html', 'bookaflight-terms.html',
]);

// Gives a page its content date and fills the PAGE_DATE slot, if it has one.
function datePage(page) {
  const date = noteLastmod(page.slug, page.body || '');
  if (page.noindex || UNDATED.has(page.slug)) return;
  page.modified = date;
  if ((page.body || '').includes(PAGE_DATE)) {
    page.dateInHead = true;
    page.body = page.body.replaceAll(PAGE_DATE, timeTag(date));
  }
}

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) await copyDir(src, dst);
    else await copyFile(src, dst);
  }
}

async function stripDir(dir) {
  if (!existsSync(dir)) return;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) await stripDir(p);
    else if (entry.name.endsWith('.js')) await writeFile(p, stripJs(await readFile(p, 'utf8')), 'utf8');
  }
}

async function build() {
  // Clean slate
  if (existsSync(dist)) await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  // 1. Copy static assets (css, js, images) verbatim.
  if (existsSync(publicDir)) await copyDir(publicDir, dist);
  // ...except the site's own scripts, which lose their comments and indentation
  // on the way (public/js/ keeps them; the vendored libraries are already
  // minified). See scripts/strip-js.mjs, and `npm run check:js` for the proof.
  await stripDir(join(dist, 'js'));

  // 2. Render every page module.
  // A page module's default export is either one page object, or an array of them
  // (used by metros.mjs, which builds one page per metro from shared data — seven
  // near-identical files would be seven places to forget to update).
  const files = (await readdir(pagesDir)).filter((f) => extname(f) === '.mjs');
  const pages = [];
  for (const f of files) {
    const mod = await import(join(pagesDir, f));
    const emitted = Array.isArray(mod.default) ? mod.default : [mod.default];
    for (const page of emitted) {
      if (!page || !page.slug) throw new Error(`Page ${f} has no default { slug }`);
      pages.push(page);
    }
  }
  // A duplicate slug means one page silently overwrites another — fail loudly.
  const seen = new Set();
  for (const p of pages) {
    if (seen.has(p.slug)) throw new Error(`Duplicate slug "${p.slug}" — two pages would write the same file`);
    seen.add(p.slug);
  }

  // Stylesheet and script links carry a fingerprint of the file (?v=...), so a
  // visitor whose browser still holds an older file under the same name (GitHub
  // Pages lets browsers keep files for 10 minutes) gets the new one with the new
  // page. Modules a script imports are not stamped: they load by their plain
  // names, from files the stamped script names.
  const stamps = new Map();
  const ASSET = /\b(href|src)="(\/?)(styles\.css|js\/[\w./-]+\.js|vendor\/[\w./-]+\.js)"/g;
  async function fingerprint(html) {
    for (const m of html.matchAll(ASSET)) {
      if (stamps.has(m[3])) continue;
      try { stamps.set(m[3], createHash('sha256').update(await readFile(join(dist, m[3]))).digest('hex').slice(0, 10)); } catch { stamps.set(m[3], null); }
    }
    return html.replace(ASSET, (all, attr, slash, path) => (stamps.get(path) ? `${attr}="${slash}${path}?v=${stamps.get(path)}"` : all));
  }

  for (const page of pages) {
    datePage(page);
    const html = await fingerprint(readableJoins(renderPage(page)));
    const outPath = join(dist, page.slug);
    // Support nested slugs like 't/index.html' (gives a clean /t/ URL).
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, html, 'utf8');
    console.log(`  ✓ ${page.slug}`);
  }

  // 3. A .nojekyll file so GitHub Pages serves everything verbatim.
  await writeFile(join(dist, '.nojekyll'), '', 'utf8');

  // 4. Runtime config for client pages (the live-trip tracker /t/). Values come
  //    from CI secrets, kept OUT of source so nothing is committed. To test the
  //    tracker locally, put the same three public client keys in a gitignored
  //    config.local.json (same shape); without either, the tracker shows a
  //    friendly "being set up" message.
  let local = {};
  try { local = JSON.parse(await readFile(join(root, 'config.local.json'), 'utf8')); } catch {}
  await writeFile(join(dist, 'config.json'), JSON.stringify({
    supabaseUrl: process.env.SUPABASE_URL || local.supabaseUrl || '',
    anonKey: process.env.SUPABASE_ANON_KEY || local.anonKey || '',
    mapboxToken: process.env.MAPBOX_TOKEN || local.mapboxToken || '',
  }), 'utf8');

  // Data the browser reads (the 3D scene and the interactive map), generated from
  // the committed live data so a data refresh never needs a code change. See
  // src/sitedata.mjs for what goes in and the rule on what never does.
  await mkdir(join(dist, 'data'), { recursive: true });
  const dataFiles = { 'site.json': siteData(), 'geo.json': geoData() };
  for (const [name, obj] of Object.entries(dataFiles)) {
    const json = JSON.stringify(obj);
    await writeFile(join(dist, 'data', name), json, 'utf8');
    console.log(`  ✓ data/${name} (${Math.round(json.length / 1024)} KB)`);
  }

  // 5. sitemap.xml + robots.txt (absolute URLs from the configured base).
  //
  // The <loc> values come from canonicalFor() — the SAME function the page layout
  // uses for its <link rel="canonical">. They used to be computed separately here
  // and drifted: the sitemap said `/` while the page claimed `/index.html`, which
  // is two URLs advertising one page and splits ranking signals between them.
  if (baseUrl) {
    const indexable = pages.filter((p) => !p.noindex && p.slug !== 'track.html');
    const urls = indexable
      .map((p) => {
        const loc = canonicalFor(p.slug);
        // Priority is a weak hint at best, but "the home page matters most, then
        // the metro pages, then everything else" is at least an honest one.
        const priority = p.slug === 'index.html' ? '1.0' : p.slug.startsWith('coverage') ? '0.8' : '0.7';
        return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmodNext[p.slug].date}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
      })
      .join('\n');
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
    await writeFile(join(dist, 'sitemap.xml'), sitemap, 'utf8');
    // The token-bearing tracker (track.html?id=<token>) is kept out of search by
    // its noindex,nofollow meta, and robots.txt must NOT block it. A crawler that
    // may not fetch a page never sees its noindex, so a blocked URL can still be
    // indexed from a link alone, token and all. Found 2026-10-09: Bing still
    // listed /track.html from a crawl before the meta existed (July), because the
    // Disallow added then stopped it ever re-reading the page. check-seo.mjs
    // fails the build if the Disallow comes back.
    //
    // The AI crawlers are named as well as covered by `*` (2026-10-09): the site
    // is meant to be read and quoted by assistants, so the welcome is stated
    // rather than implied. A crawler obeys only the most specific group that
    // names it, so any rule added later must go in both groups.
    const rules = 'Allow: /\n';
    await writeFile(
      join(dist, 'robots.txt'),
      `User-agent: *\n${rules}\n# AI assistants and AI search: welcome to read and quote the whole site.\n${AI_CRAWLERS.map((ua) => `User-agent: ${ua}\n`).join('')}${rules}\nSitemap: ${baseUrl}/sitemap.xml\n`,
      'utf8',
    );
    const dates = [...new Set(indexable.map((p) => lastmodNext[p.slug].date))].sort();
    console.log(`  ✓ sitemap.xml (${indexable.length} URLs, lastmod ${dates.join(', ')})`);

    // /llms.txt: the site's facts in one Markdown file for AI assistants
    // (src/llms.mjs says why). Built from the same pages and data as the site.
    const llms = llmsTxt(pages, buildDate);
    await writeFile(join(dist, 'llms.txt'), llms, 'utf8');
    console.log(`  ✓ llms.txt (${Math.round(llms.length / 1024)} KB)`);

    // The IndexNow key file (site.config.mjs, indexNowKey): its presence at the
    // site root is what proves an IndexNow ping (scripts/indexnow.mjs) is ours.
    if (site.indexNowKey) await writeFile(join(dist, `${site.indexNowKey}.txt`), site.indexNowKey, 'utf8');

    // Bing Webmaster Tools' XML-file verification (site.config.mjs, verification.bingXml).
    const bingXml = site.verification?.bingXml || [];
    if (bingXml.length) {
      await writeFile(
        join(dist, 'BingSiteAuth.xml'),
        `<?xml version="1.0"?>\n<users>\n${bingXml.map((t) => `\t<user>${t}</user>\n`).join('')}</users>\n`,
        'utf8',
      );
    }
  }

  // Keep the store tidy (a removed page drops out) and write it only when it moved.
  const nextJson = JSON.stringify(lastmodNext, null, 1) + '\n';
  if (nextJson !== JSON.stringify(lastmodStore, null, 1) + '\n') await writeFile(lastmodPath, nextJson, 'utf8');
  // Publish the store with the site. The deploy seeds the next build from the
  // LIVE copy (deploy.yml), so a page's date moves only when the page does. The
  // committed copy alone was not enough: the changelog commits never carry it,
  // so every deploy re-stamped every page changed since its last commit with that
  // day's date, and the whole sitemap read "changed today" (seen 2026-10-15).
  await writeFile(join(dist, 'lastmod.json'), nextJson, 'utf8');

  console.log(`\nBuilt ${pages.length} pages → ${dist}`);
}

build().catch((err) => {
  console.error('\nBuild failed:', err);
  process.exit(1);
});
