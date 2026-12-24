#!/usr/bin/env node
// check-seo.mjs — guards the SEO invariants of the built site.
//
//   npm run build && npm run check
//
// Every check here exists because something was actually wrong, or would have
// silently broken later. This is not a linter for its own sake:
//
//  - The sitemap and the canonical tags genuinely drifted: the sitemap advertised
//    "/" while the home page declared "/index.html" as canonical. Two URLs for one
//    page splits its ranking signals, and nothing surfaced it.
//  - track.html carries a bearer token in its URL and had NO robots directive at
//    all, despite a build comment claiming it did.
//  - Duplicate titles and descriptions across pages are the single most common way
//    a small site ends up with pages competing against each other.
//
// Exits non-zero on failure, so it can gate a deploy.

import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, 'dist');

if (!existsSync(dist)) {
  console.error('No dist/ — run `npm run build` first.');
  process.exit(1);
}

const failures = [];
const warnings = [];
const fail = (msg) => failures.push(msg);
const warn = (msg) => warnings.push(msg);

const pick = (html, re) => (html.match(re) || [])[1];

const files = (await readdir(dist)).filter((f) => f.endsWith('.html'));
const pages = [];

for (const file of files) {
  const html = await readFile(join(dist, file), 'utf8');
  pages.push({
    file,
    html,
    canonical: pick(html, /<link rel="canonical" href="([^"]*)"/),
    robots: pick(html, /<meta name="robots" content="([^"]*)"/),
    title: pick(html, /<title>([^<]*)<\/title>/),
    description: pick(html, /<meta name="description" content="([^"]*)"/),
    ogUrl: pick(html, /<meta property="og:url" content="([^"]*)"/),
    ogImage: pick(html, /<meta property="og:image" content="([^"]*)"/),
    h1s: (html.match(/<h1[^>]*>/g) || []).length,
    jsonLd: pick(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/),
  });
}

// ---- 1. Canonicals present and absolute --------------------------------------
for (const p of pages) {
  if (!p.canonical) fail(`${p.file}: no <link rel="canonical">`);
  else if (!/^https?:\/\//.test(p.canonical)) fail(`${p.file}: canonical is not absolute (${p.canonical})`);
  if (p.ogUrl && p.canonical && p.ogUrl !== p.canonical) {
    fail(`${p.file}: og:url (${p.ogUrl}) disagrees with canonical (${p.canonical})`);
  }
}

// ---- 2. Sitemap exactly matches the indexable canonicals ---------------------
const sitemapPath = join(dist, 'sitemap.xml');
if (!existsSync(sitemapPath)) {
  fail('no sitemap.xml');
} else {
  const sitemap = await readFile(sitemapPath, 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]).sort();
  const indexable = pages
    .filter((p) => !/noindex/.test(p.robots || ''))
    .map((p) => p.canonical)
    .sort();

  const missing = indexable.filter((u) => !locs.includes(u));
  const extra = locs.filter((u) => !indexable.includes(u));
  for (const u of missing) fail(`indexable page missing from sitemap: ${u}`);
  for (const u of extra) fail(`sitemap lists a URL that is noindex or does not exist: ${u}`);
  if (!/<lastmod>/.test(sitemap)) warn('sitemap has no <lastmod> entries');
  // Every entry carries a real date, and none is in the future.
  const today = new Date().toISOString().slice(0, 10);
  const mods = [...sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((m) => m[1]);
  if (mods.length !== locs.length) fail(`sitemap has ${locs.length} URLs but ${mods.length} <lastmod> entries`);
  for (const d of mods) if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today) fail(`sitemap <lastmod> is not a valid past date: ${d}`);

  // One date per page: the sitemap, the WebPage node and the line a reader sees
  // must agree, or a crawler has three answers to "when did this change?". The
  // date comes from the page's own content (build.mjs), so dates that all move
  // together mean something shared crept back into the hash.
  const lastmods = new Map([...sitemap.matchAll(/<loc>([^<]*)<\/loc>\s*<lastmod>([^<]*)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
  const dated = [];
  for (const p of pages) {
    let node = null;
    try { node = JSON.parse(p.jsonLd)['@graph'].find((n) => n['@type'] === 'WebPage'); } catch {}
    const declared = node && node.dateModified;
    if (!declared) continue;
    dated.push(declared);
    if (lastmods.get(p.canonical) !== declared) fail(`${p.file}: dateModified ${declared} disagrees with its sitemap <lastmod> ${lastmods.get(p.canonical)}`);
    const main = p.html.slice(p.html.indexOf('<main'), p.html.indexOf('</main>'));
    if (!main.includes(`<time datetime="${declared}">`)) fail(`${p.file}: dateModified ${declared} is not the date shown on the page`);
  }
  if (dated.length < 30) fail(`only ${dated.length} pages carry a content date (expected every indexable page but the legal ones)`);
}

// ---- 3. The token-bearing tracker must never be indexable --------------------
const track = pages.find((p) => p.file === 'track.html');
if (track) {
  if (!/noindex/.test(track.robots || '')) {
    fail('track.html is NOT noindex — its URL carries a live-location bearer token');
  }
  const robotsTxt = join(dist, 'robots.txt');
  if (existsSync(robotsTxt)) {
    const txt = await readFile(robotsTxt, 'utf8');
    // robots.txt must NOT block the tracker: a crawler that may not fetch it never
    // sees the noindex, and indexes the bare URL from links (Bing did, until
    // 2026-10-09; build.mjs step 5 has the story). A crawler obeys only the most
    // specific group that names it, so every group must carry the same rules, or
    // the named AI crawlers (2026-10-09) drift from `*`. And no group may shut a
    // crawler out of the whole site: the point is to be read.
    const groups = [];
    let cur = null;
    for (const raw of txt.split('\n')) {
      const line = raw.replace(/#.*/, '').trim();
      const m = line.match(/^([A-Za-z-]+):\s*(.*)$/);
      if (!m) continue;
      const [, key, val] = m;
      if (/^user-agent$/i.test(key)) {
        if (!cur || cur.rules.length) groups.push((cur = { agents: [], rules: [] }));
        cur.agents.push(val);
      } else if (cur && /^(allow|disallow)$/i.test(key)) {
        cur.rules.push(`${key.toLowerCase()}:${val}`);
      }
    }
    if (!groups.length) fail('robots.txt has no User-agent group');
    for (const g of groups) {
      const who = g.agents.join(', ');
      if (g.rules.some((r) => /^disallow:\/track/.test(r))) fail(`robots.txt blocks /track.html for ${who}, so its noindex is never seen`);
      if (g.rules.includes('disallow:/')) fail(`robots.txt shuts ${who} out of the whole site (Disallow: /)`);
      if (g.rules.join('\n') !== groups[0].rules.join('\n')) fail(`robots.txt group for ${who} has different rules from the first group`);
    }
  }
}

// Its link must never ride a Referer header. Every page sends none, except the
// tracker, which sends the bare site address so its Mapbox token can be locked to it.
for (const p of pages) {
  const policy = pick(p.html, /<meta name="referrer" content="([^"]*)"/);
  const want = p.file === 'track.html' ? 'strict-origin' : 'no-referrer';
  if (policy !== want) fail(`${p.file}: referrer policy is ${policy || 'missing'}, expected ${want}`);
}

// ---- 3b. The Founding 30 page stops when its links do -----------------------
// Apple refuses the codes after 31 December 2026. The page had no end date, so it
// would have gone on handing them out, and gone on showing a browser the dead link
// it had saved. Runs the page's own script either side of the moment.
{
  const page = pages.find((p) => p.file === 'founding-30.html');
  const script = page && [...page.html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('founding-claim'));
  if (page && !script) fail('founding-30.html: its claim script was not found');
  const LINK = 'https://apps.apple.com/redeem?code=TEST';
  async function open({ at, saved, claim }) {
    const els = {}, asked = [];
    const now = { t: Date.parse(at) };
    const el = (id) => (els[id] ||= { hidden: ['f30-got', 'f30-ios'].includes(id), disabled: id === 'f30-btn', textContent: '', href: '#', attrs: {}, on: {}, parentNode: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.on[k] = f; } });
    class FakeDate extends Date { static now() { return now.t; } }
    vm.runInNewContext(script, {
      document: { getElementById: el }, navigator: { userAgent: 'iPhone' }, window: {}, Promise, JSON, Date: FakeDate, setTimeout,
      localStorage: { getItem: () => saved || null, setItem() {} },
      fetch: async (url, o) => { const a = o ? JSON.parse(o.body).action : url; asked.push(a); return { json: async () => (a === 'status' ? { ok: true, left: 12, total: 30 } : a === 'claim' ? claim || { ok: true, link: LINK, left: 11, total: 30 } : { supabaseUrl: 'https://db.test' }) }; },
    });
    const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
    await settle();
    return { el, asked, now, tap: async (id) => { let stopped = false; el(id).on.click?.({ preventDefault() { stopped = true; } }); await settle(); return stopped; } };
  }
  const isOver = (p) => /^This offer has ended/.test(p.el('f30-msg').textContent) && p.el('f30-btn').hidden && p.el('f30-got').hidden;
  if (script) {
    const say = (ok, what) => { if (!ok) fail(`founding-30.html: ${what}`); };
    const LAST = '2026-12-31T23:59:00+02:00', AFTER = '2027-01-01T00:00:00+02:00';
    const open1 = await open({ at: LAST });
    say(!open1.el('f30-btn').disabled && open1.el('f30-left').textContent === 12, 'the offer is not open on its last evening');
    await open1.tap('f30-btn');
    say(!open1.el('f30-got').hidden && open1.el('f30-link').href === LINK, 'a claim on the last evening shows no link');
    open1.now.t = Date.parse(AFTER);
    say((await open1.tap('f30-link')) && isOver(open1), 'a page left open past the end still sends people to a dead link');
    const late = await open({ at: AFTER });
    say(isOver(late) && !late.asked.length, 'a visit after 31 December 2026 can still claim');
    say(isOver(await open({ at: AFTER, saved: LINK })), 'a saved link is still shown as ready after 31 December 2026');
    const refused = await open({ at: LAST, claim: { ok: false, reason: 'ended' } });
    await refused.tap('f30-btn');
    say(isOver(refused), "the server's 'ended' answer is not shown as the end of the offer");
  }
}

// ---- 4. JSON-LD parses -------------------------------------------------------
for (const p of pages) {
  if (!p.jsonLd) {
    fail(`${p.file}: no JSON-LD structured data`);
    continue;
  }
  try {
    const parsed = JSON.parse(p.jsonLd.replace(/\\u003c/g, '<'));
    if (!parsed['@graph'] || !parsed['@graph'].length) fail(`${p.file}: JSON-LD has an empty @graph`);
  } catch (e) {
    fail(`${p.file}: JSON-LD does not parse — ${e.message}`);
  }
}

// ---- 5. Unique titles and descriptions ---------------------------------------
for (const field of ['title', 'description']) {
  const byValue = new Map();
  for (const p of pages) {
    if (!p[field]) {
      fail(`${p.file}: missing ${field}`);
      continue;
    }
    if (!byValue.has(p[field])) byValue.set(p[field], []);
    byValue.get(p[field]).push(p.file);
  }
  for (const [value, owners] of byValue) {
    if (owners.length > 1) {
      fail(`duplicate ${field} across ${owners.join(', ')} — "${value.slice(0, 60)}…"`);
    }
  }
}

// ---- 6. Exactly one <h1> per page --------------------------------------------
for (const p of pages) {
  if (p.h1s === 0) fail(`${p.file}: no <h1>`);
  else if (p.h1s > 1) warn(`${p.file}: ${p.h1s} <h1> elements (expected 1)`);
}

// ---- 7. Social image is absolute ---------------------------------------------
for (const p of pages) {
  if (p.ogImage && !/^https?:\/\//.test(p.ogImage)) {
    fail(`${p.file}: og:image must be an absolute URL (${p.ogImage})`);
  }
}

// ---- 8. Images carry intrinsic dimensions (prevents layout shift) ------------
for (const p of pages) {
  const imgs = p.html.match(/<img\b[^>]*>/g) || [];
  const bad = imgs.filter((t) => !/\bwidth=/.test(t) || !/\bheight=/.test(t));
  if (bad.length) warn(`${p.file}: ${bad.length} <img> without width/height (causes layout shift)`);
}

// ---- 8b. Search Console verification tag survives ----------------------------
// Google re-checks the verification tag periodically. If it is ever removed, the
// property un-verifies and every scrap of search data stops arriving — silently,
// with no error anywhere. Since the token lives in site.config.mjs, a careless
// edit is all it would take, so the build refuses to ship without it.
{
  const { site: cfg } = await import('../site.config.mjs');
  if (cfg.verification?.google) {
    const home = pages.find((p) => p.file === 'index.html');
    if (home && !home.html.includes(cfg.verification.google)) {
      fail('the Google Search Console verification token is configured but missing from the home page');
    }
  } else {
    warn('no Google Search Console verification token set — search data will not be collected');
  }
  // The same for Bing Webmaster Tools (the index behind Copilot): a lost tag
  // un-verifies the site there just as quietly.
  if (cfg.verification?.bing) {
    const home = pages.find((p) => p.file === 'index.html');
    if (home && !home.html.includes(`<meta name="msvalidate.01" content="${cfg.verification.bing}"/>`)) {
      fail('the Bing Webmaster Tools verification token is configured but missing from the home page');
    }
  }
  for (const t of cfg.verification?.bingXml || []) {
    const xml = join(dist, 'BingSiteAuth.xml');
    if (!existsSync(xml) || !(await readFile(xml, 'utf8')).includes(`<user>${t}</user>`)) {
      fail(`the Bing verification token ${t} is configured but missing from /BingSiteAuth.xml`);
    }
  }
}

// ---- 8c. Image rules that set width must also set height ---------------------
// Every <img> carries width and height attributes so the browser can reserve the
// right box before the file arrives. Those attributes are presentational hints:
// a CSS rule that sets `width` but no `height` leaves the height attribute in
// force, so the image renders at its full intrinsic height. That shipped once —
// the gallery screenshots rendered 248px wide by 2622px tall, stretched roughly
// five times vertically — and it is invisible in the markup, so it needs a guard.
{
  const css = await readFile(join(root, 'public', 'styles.css'), 'utf8');
  for (const m of css.matchAll(/([^{}\n]*(?:\bimg\b|-img\b)[^{}\n]*)\{([^}]*)\}/g)) {
    const sel = m[1].trim();
    const body = m[2];
    if (sel.startsWith('/*') || sel.startsWith('@')) continue;
    const setsWidth = /(?:^|;|\s)width\s*:/.test(body);
    const setsHeight = /(?:^|;|\s)height\s*:/.test(body);
    // A rule that only overrides width is fine IF a base rule on the same element
    // already supplies height — that is true for `.hero-device .device-img`, which
    // rides on `.device-img { height: auto }`. Only flag rules with no such base.
    if (setsWidth && !setsHeight) {
      const base = sel.split(/\s+/).pop();
      const baseHasHeight = new RegExp(`(^|\\})\\s*${base.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}\\s*\\{[^}]*height\\s*:`, 'm').test(css);
      if (!baseHasHeight) {
        fail(`CSS rule "${sel}" sets width on an image without height — the height attribute will distort it. Add height: auto.`);
      }
    }
  }
}

// ---- 9. Every referenced image actually exists -------------------------------
// The <picture> elements reference three formats at three widths each, all
// generated by `npm run images`. Forgetting to run it, or renaming a capture,
// produces a page that builds cleanly and renders a broken image to every visitor.
for (const p of pages) {
  const refs = new Set();
  for (const m of p.html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) refs.add(m[1]);
  for (const m of p.html.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const entry of m[1].split(',')) {
      const url = entry.trim().split(/\s+/)[0];
      if (url) refs.add(url);
    }
  }
  for (const ref of refs) {
    if (/^(https?:)?\/\//.test(ref) || ref.startsWith('data:')) continue;
    if (!existsSync(join(dist, ref))) fail(`${p.file}: references a missing image — ${ref}`);
  }
}

// ---- 10. Published figures match the committed live data ---------------------
const stats = JSON.parse(await readFile(join(root, 'src', 'data', 'stats.json'), 'utf8'));
const home = pages.find((p) => p.file === 'index.html');
if (home) {
  // Figures use the South African format since the 2026/09 redesign: a space as
  // the thousands separator, written as a non-breaking space (see fmt() in
  // site.config.mjs). Accept the raw character or its HTML entity.
  const group = (sep) => String(stats.totals.zones).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const zonesFormatted = group(' ');
  if (!['\u00a0', '&nbsp;', ' '].some((sep) => home.html.includes(group(sep)))) {
    warn(`home page does not mention the live zone count (${zonesFormatted}); figures may be stale`);
  }
  // Catch the specific stale numbers this site shipped for weeks.
  for (const stale of ['2,500+', '1,100+', 'five metros']) {
    if (home.html.includes(stale)) fail(`home page still contains the stale figure "${stale}"`);
  }
}

// ---- 10b. Every page states the same coverage totals -----------------------
// Search engines and AI assistants quote whichever page they read, so a page
// still saying "15 metros" or an old area count is repeated with confidence (a
// 2026-10-26 audit found 14, 15 and 7 metros in search snippets of older
// builds). Every "N metros" must be the live total, "the other N metros" one
// less; every "N rated areas across/in M metros" must carry the live area total.
// The hotspot page counts the metros that HAVE hotspots, a different figure.
{
  const total = stats.totals.metros;
  const zonesTotal = String(stats.totals.zones);
  const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0|\u202f/g, ' ').replace(/\s+/g, ' ');
  const llms = existsSync(join(dist, 'llms.txt')) ? await readFile(join(dist, 'llms.txt'), 'utf8') : '';
  for (const [file, text] of [...pages.map((p) => [p.file, visible(p.html)]), ['llms.txt', visible(llms)]]) {
    for (const m of text.matchAll(/(\bother\s+)?\b(\d+)\s+(?:South African\s+)?metros\b/gi)) {
      const n = Number(m[2]);
      if (file === 'hijacking-hotspots.html') continue;
      if (m[1] ? n !== total - 1 : n !== total) fail(`${file}: says "${m[0].trim()}" but the live total is ${total} metros`);
    }
    for (const m of text.matchAll(/(\d[\d ]*\d|\d)\s+(?:rated\s+)?(?:areas|risk zones)\s+(?:across|in)\s+(\d+)\s+(?:South African\s+)?metros/gi)) {
      if (m[1].replace(/ /g, '') !== zonesTotal) fail(`${file}: says "${m[0]}" but the live total is ${zonesTotal} rated areas`);
    }
  }
}

// ---- 10c. No page rates a place where people live --------------------------
// README rule 2: the ratings are drawn in the app, for the driver about to pass.
// A permanent page that says which township or suburb carries the top rating is a
// redline map, whatever it was written for. Three metro pages did exactly that
// from 2026-11-10 to 2026-12-23, above a line saying Tsamaya never does. A
// sentence that holds both a place from this list and rating words fails. Naming
// a place as covered is fine, and so is rating a road. Add a new metro's
// townships and suburbs here with its entry in src/data/metros.mjs. Botshabelo
// and Thaba Nchu are left out: the N8 stretch beside them is described by name.
{
  const HOMES = ('townships?|informal settlements?|suburbs|estates|Soweto|Alexandra|Diepsloot|Hillbrow|Khayelitsha|Mitchells Plain|Cape Flats|Philippi|Nyanga|Gugulethu|Langa|Delft|' +
    'Soshanguve|Mabopane|Winterveld|Hammanskraal|Temba|Mamelodi|Atteridgeville|Marabastad|Tembisa|Katlehong|Thokoza|Vosloorus|Daveyton|Munsieville|Kagiso|Khutsong|Phokeng|' +
    'Umlazi|KwaMashu|Inanda|Phoenix|Motherwell|KwaNobuhle|Northern Areas|KwaGuqa|Mhluzi|Botleng|Edendale|Imbali|Vulindlela|Seshego|Mankweng|Turfloop|Sebayeng|' +
    'Mdantsane|Zwelitsha|Dimbaza|Quigney|Southernwood|Pacaltsdorp|Thembalethu|Conville|Rosedale|Nemato|Sebokeng|Evaton|Sharpeville|Lakeside|Bophelong|Boipatong|Tshepiso|Ratanda|' +
    "Mbekweni|Paarl East|Dalvale|Klein Nederburg|Groenheuwel|Amstelhof|Hillcrest|Van Wyks Vlei|Oukasie|Letlhabile|Mothutlung|Damonsville|Majakaneng|Lethabong|Mmakau|" +
    'Sibasa|Shayandima|Makwarela|Tshilamba|Madadeni|Osizweni|Blaauwbosch|KwaMathukuza|Thabong|Bronville|Meloding|Kutlwanong|Nyakallong|Phomolong|Mmamahabane|' +
    'Jouberton|Kanana|Khuma|Tigane|Esikhawini|eSikhaleni|Ngwelezane|Nseleni|Aquadene');
  const RATED = '(?:top|highest|lowest|low|high|higher|medium) (?:risk )?(?:rating|band|risk)|top-band|rated (?:a step )?(?:low|high|lower|higher|medium|as)|(?:a step|go(?:es)? up) (?:lower|higher|up|a step)|assessed clear|are marked|risky|dangerous|unsafe|hotspots?';
  const home = new RegExp(`\\b(?:${HOMES})\\b(?!\\s+(?:Main )?(?:Road|Street|Drive|Avenue|Interchange))`), rated = new RegExp(`\\b(?:${RATED})\\b`, 'i');
  const roadTo = new RegExp(`\\b[NMR]\\d+ (?:to|past|through) (?:${HOMES})\\b`, 'g'); // "the R71 to Mankweng" is a road
  for (const p of pages) {
    const blocks = p.html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').split(/<\/?(?:p|li|h[1-6]|dd|dt|td|th|span|figcaption|section|div)\b[^>]*>/);
    const hits = new Set();
    for (const s of [p.description || '', ...blocks].flatMap((b) => b.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').split(/(?<=[.?!])\s/))) {
      if (home.test(s.replace(roadTo, ' ')) && rated.test(s)) hits.add(s.trim());
    }
    for (const s of hits) fail(`${p.file}: gives a rating beside a place where people live: "${s.slice(0, 160)}"`);
  }
}

// ---- 10d. Claims this site has already had to take back --------------------
// Each was published, contradicted another page or the app, and was corrected.
// The words are matched as written, in the whole page (FAQ markup included).
const RETRACTED = [
  // A blank map means no data, never "checked and clear" (Cape Town's FAQ, to 2026-12-23).
  [/nothing was flagged/i, 'a blank map means no data, not no risk'],
  // The N routes and the main R routes are rated between the metros (OPEN_ROAD, src/facts.mjs).
  [/rest of the open road has|only at the ends|without risk data|simply has no risk data|on some stretches of the (?:N1|national)/i, 'the main routes between the metros are rated (OPEN_ROAD in src/facts.mjs)'],
];
{
  const llms = existsSync(join(dist, 'llms.txt')) ? await readFile(join(dist, 'llms.txt'), 'utf8') : '';
  for (const [file, text] of [...pages.map((p) => [p.file, p.html]), ['llms.txt', llms]]) {
    for (const [re, truth] of RETRACTED) {
      const m = text.match(re);
      if (m) fail(`${file}: says "${m[0]}", but ${truth}`);
    }
  }
}

// ---- 10e. The hotspot count carries the day it was read --------------------
// The list is live in the app and a copy here, so "115 on the map today" was untrue
// from the first change the team made after the copy.
{
  const { asOf } = JSON.parse(await readFile(join(root, 'src', 'data', 'hotspots.json'), 'utf8'));
  const page = pages.find((p) => p.file === 'hijacking-hotspots.html');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf || '')) fail('src/data/hotspots.json has no asOf date');
  else if (page && !page.html.includes(`on <time datetime="${asOf}">`)) fail('hijacking-hotspots.html does not say what day its hotspot count was read');
}

// ---- 11. No em dashes in published copy ------------------------------------
// House style since the 2026/09 redesign: commas, colons or full stops, never an
// em dash. Scripts and styles are ignored; only what a reader can see counts.
// The legal pages are exempt: they are verbatim copies of the app's legal text
// (src/content/*.md, kept in step with the app repo's legal/*.md), and their
// wording is changed there, not here.
const LEGAL = new Set(['privacy.html', 'terms.html']);
for (const p of pages) {
  if (LEGAL.has(p.file)) continue;
  const visible = p.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const n = (visible.match(/\u2014|&mdash;|&#8212;/g) || []).length;
  if (n) fail(`${p.file}: ${n} em dash${n > 1 ? 'es' : ''} in the page copy (use a comma, colon or full stop)`);
}

// ---- 12. The 3D library only where there is a scene ------------------------
// Three.js is the heaviest file on the site (about 141 KB gzipped). A page that
// loads it must have a <canvas> for it to draw on; anything else is a text page
// paying for a scene it never shows, on a phone that pays for the data.
for (const p of pages) {
  if (/three\.scene\.min\.js/.test(p.html) && !/<canvas\b/.test(p.html)) {
    fail(`${p.file}: loads the 3D library (vendor/three.scene.min.js) but has no <canvas>`);
  }
}

// ---- Report ------------------------------------------------------------------
console.log(`\nChecked ${pages.length} pages in dist/\n`);
if (warnings.length) {
  console.log('  Warnings:');
  for (const w of warnings) console.log(`    ~ ${w}`);
  console.log();
}
if (failures.length) {
  console.log('  Failures:');
  for (const f of failures) console.log(`    ✗ ${f}`);
  console.log(`\n  ${failures.length} check(s) failed.\n`);
  process.exit(1);
}
console.log(`  All checks passed${warnings.length ? ` (${warnings.length} warning(s))` : ''}.\n`);
