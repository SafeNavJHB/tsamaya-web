// metros.mjs — builds one landing page per metro from shared data.
//
// Exports an ARRAY of pages (build.mjs accepts either a page or an array), so the
// seven metro pages stay one template rather than seven files that drift apart.
//
// WHY THESE PAGES EXIST
// People do not search for "Tsamaya" — the brand collides with a government
// transport programme and a street in Mamelodi. They search for what they want:
// "safest route to OR Tambo", "avoid hijacking hotspots Johannesburg". A page per
// metro is the only structure that can answer those queries. The home page cannot
// rank for seven cities at once.
//
// Content rule: roads and driving context, never named residential areas.
// See the editorial note at the top of src/data/metros.mjs.

import { readFileSync } from 'node:fs';
import { site, stats, fmt, timeTag } from '../../site.config.mjs';
import { metros as metroContent } from '../data/metros.mjs';
import { faqNode, breadcrumbNode } from '../seo.mjs';
import { exploreSection } from '../explore.mjs';
import { siteData } from '../sitedata.mjs';
import { pageHead, sec, faqSec, getSec, linkQ, M } from '../kit.mjs';

// Pair the editorial content with the live numbers for that metro.
const joined = metroContent
  .map((content) => ({ content, data: stats.metros.find((m) => m.key === content.key) }))
  .filter((x) => x.data && x.data.zones > 0);
const SD = siteData(), BANDS = SD.bands, RED = Object.fromEntries(SD.metros.map((m) => [m.key, m.red]));
const nMetros = stats.totals.metros;
const BAND_LINE = { day: 'in the daytime', evening: 'in the evening', night: 'at night' };
const bandLabel = (b) => `areas rated high risk ${BAND_LINE[b.key] || b.name.toLowerCase()}, ${b.from} to ${b.to}`;

// A metro's coverage outline (its rated areas dissolved into one shape, from
// src/data/metro-shapes.json), projected on its own: longitude scaled by the
// cosine of the latitude, the longer side 600 units. The outline shows where
// ratings exist, never which parts are high risk. `at` projects a point the
// same way, for the hotspot markers.
const SHAPES = JSON.parse(readFileSync(new URL('../data/metro-shapes.json', import.meta.url), 'utf8')).metros;
function outline(key) {
  const rings = (SHAPES[key] && SHAPES[key].rings) || [];
  const pts = rings.flat();
  if (!pts.length) return null;
  const lat0 = pts.reduce((a, p) => a + p[1], 0) / pts.length, k = Math.cos((lat0 * Math.PI) / 180);
  const xs = pts.map((p) => p[0] * k), ys = pts.map((p) => -p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sc = 600 / Math.max(x1 - x0, y1 - y0), pad = 14;
  const W = Math.round((x1 - x0) * sc + pad * 2), H = Math.round((y1 - y0) * sc + pad * 2);
  const at = (lng, lat) => [(lng * k - x0) * sc + pad, (-lat - y0) * sc + pad];
  const d = rings.map((r) => 'M' + r.map((p) => at(p[0], p[1]).map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z').join('');
  return { W, H, d, at };
}

// Reported hijacking and smash-and-grab hotspots (src/data/hotspots.json, copied
// from the app by scripts/sync-hotspots.mjs). Points on roads, labelled by the
// road only: the editorial rule above still holds. Awareness only, as in the
// app: they never change a route, and the list is not complete.
const HOTSPOT_DATA = JSON.parse(readFileSync(new URL('../data/hotspots.json', import.meta.url), 'utf8'));
const HS_KIND = {
  hijacking: { word: 'Hijacking', cls: 'hj' },
  smash_and_grab: { word: 'Smash-and-grab', cls: 'sg' },
  both: { word: 'Hijacking and smash-and-grab', cls: 'hj' },
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
for (const h of HOTSPOT_DATA.hotspots) {
  if (!HS_KIND[h.type]) throw new Error(`hotspots.json: ${h.id} has unknown type "${h.type}"`);
  if (!metroContent.some((m) => m.key === h.city)) throw new Error(`hotspots.json: ${h.id} is in "${h.city}", which has no metro page`);
}
// Hijacking first, then smash-and-grab, each by road name: the list and the
// markers share this order, and the index links a row to its marker.
function hotspotsIn(key) {
  const order = ['hijacking', 'both', 'smash_and_grab'];
  return HOTSPOT_DATA.hotspots
    .filter((h) => h.city === key)
    .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || a.label.localeCompare(b.label));
}

function metroPage({ content, data }) {
  const others = joined.filter((x) => x.content.key !== content.key);
  const red = RED[content.key], z = data.zones, name = content.name;
  const night = BANDS[BANDS.length - 1];
  const o = outline(content.key);
  const hs = o ? hotspotsIn(content.key) : [];
  // A marker off the drawing would be clipped without a word; the site's rule is
  // that missing data is loud (see the note on shapes in README.md).
  for (const h of hs) {
    const [x, y] = o.at(h.lng, h.lat);
    if (x < 0 || y < 0 || x > o.W || y > o.H) throw new Error(`hotspots.json: ${h.id} (${h.lng}, ${h.lat}) falls outside the ${name} map. Check its position in the app, or re-run npm run shapes.`);
  }
  const nHj = hs.filter((h) => h.type !== 'smash_and_grab').length, nSg = hs.length - nHj;
  const nHs = `${hs.length} reported hotspot${hs.length === 1 ? '' : 's'}`;

  // The figure and the numbers. Without JavaScript the list shows every band
  // and the big number shows night; metro.js switches the big number to the
  // band in force (true values only: a crossfade, never a count-up).
  const figure = o ? `
      <figure class="mx-map" data-reveal>
        <svg viewBox="0 0 ${o.W} ${o.H}" role="img" aria-label="Outline of the rated ground in ${name}" focusable="false">
          <defs><pattern id="mx-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1.2"/></pattern></defs>
          <path class="mx-fill" fill-rule="evenodd" d="${o.d}"/>
          <path class="mx-line" d="${o.d}"/>${hs.length ? `
          <g class="mx-hs">
            ${hs.map((h, i) => { const [x, y] = o.at(h.lng, h.lat); return `<g class="hs ${HS_KIND[h.type].cls}" data-h="${i}" data-label="${esc(`${HS_KIND[h.type].word}: ${h.label}`)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="hs-halo" r="13"/><circle class="hs-dot" r="5.5"/></g>`; }).join('\n            ')}
          </g>` : ''}
        </svg>${hs.length ? `
        <div class="mx-key" role="group" aria-label="Show on the map">
          ${nHj ? `<button class="mk hj hud" type="button" data-t="hj" aria-pressed="true"><i aria-hidden="true"></i>Hijacking <b class="num">${nHj}</b></button>` : ''}
          ${nSg ? `<button class="mk sg hud" type="button" data-t="sg" aria-pressed="true"><i aria-hidden="true"></i>Smash-and-grab <b class="num">${nSg}</b></button>` : ''}
        </div>
        <p class="mx-tip hud" id="mx-tip" aria-live="polite" hidden></p>` : ''}
        <figcaption class="hud">Rated ground in ${name}${hs.length ? `, with ${nHs}` : ''}. Tsamaya names roads, never neighbourhoods.</figcaption>
      </figure>` : '';
  const panel = `
      <div class="mx-panel">
        <p class="kick hud" id="mx-k">Areas rated high risk, by time of day</p>
        <div class="tabs" role="tablist" aria-labelledby="mx-k">
          ${BANDS.map((b, i) => `<button class="tab hud" type="button" role="tab" id="mx-t${i}" data-b="${i}" data-r="${red[b.key]}" data-l="${bandLabel(b)}" aria-controls="mx-p" aria-selected="${i === BANDS.length - 1}" tabindex="${i === BANDS.length - 1 ? 0 : -1}">${b.name}<span class="now" aria-hidden="true"></span></button>`).join('')}
        </div>
        <div class="tp" id="mx-p" role="tabpanel" aria-labelledby="mx-t${BANDS.length - 1}" data-z="${z}">
          <p class="tp-n num" id="mx-n">${fmt(red[night.key])}</p>
          <p class="tp-l" id="mx-l">${bandLabel(night)}</p>
          <div class="tp-bar" aria-hidden="true"><i style="transform:scaleX(${(red[night.key] / z).toFixed(3)})"></i></div>
          <p class="tp-sc hud" aria-hidden="true"><span data-v="0"></span><span data-v="${fmt(z)} rated areas"></span></p>
        </div>
        <ul class="tp-all">
          ${BANDS.map((b) => `<li><span class="hud">${b.name}, ${b.from} to ${b.to}</span><b class="num">${fmt(red[b.key])}</b></li>`).join('\n          ')}
        </ul>
        <p class="fine">Of the ${fmt(z)} rated areas in ${name}, these are the ones at the highest of the four risk levels, for each of the three times of day. Every figure comes straight from the live database, read on ${timeTag(stats.asOf)}. The lowest band means an area was checked and carries no routing penalty, which is different from an area we have no data for. A rating describes an area's history of vehicle crime, not what is happening on a street right now: lower risk is not no risk.</p>
      </div>`;

  const numbers = `
<section class="sec mx" aria-label="${name} in numbers">
  <div class="wrap mx-in">${figure}${panel}
  </div>
</section>`;

  const hotspots = hs.length ? sec({
    id: 'hotspots',
    kick: 'Hotspots',
    title: `${nHs} in ${name}`,
    lead: `Off-ramps, intersections and stretches of road where hijackings and smash-and-grabs have been reported. The app marks them on the map and gives a spoken heads-up as you approach one. They are awareness only: a hotspot never changes your route, and this is not a complete list.`,
    inner: `
    <div class="hs-cols" data-reveal>${[['hj', 'Hijacking', (h) => h.type !== 'smash_and_grab'], ['sg', 'Smash-and-grab', (h) => h.type === 'smash_and_grab']].map(([cls, word, pick]) => {
      const rows = hs.map((h, i) => [h, i]).filter(([h]) => pick(h));
      return rows.length ? `
      <div class="hs-col">
        <h3 class="hs-h hud"><i class="hs-sw ${cls}" aria-hidden="true"></i>${word}<span class="num">${rows.length}</span></h3>
        <ul class="hs-list">
          ${rows.map(([h, i]) => `<li data-h="${i}" tabindex="0">${esc(h.label)}</li>`).join('\n          ')}
        </ul>
      </div>` : '';
    }).join('')}
    </div>
    <p class="fine" data-reveal>${esc(HOTSPOT_DATA.attribution)} Positions are approximate. Each hotspot is labelled by its road: Tsamaya names roads, never the neighbourhoods around them.</p>`,
  }) : '';

  const driving = sec({
    id: 'driving',
    kick: 'Driving here',
    title: 'What to know on these roads',
    inner: `
    <ol class="cards">
      ${content.context.map((c, i) => `<li class="card" data-reveal><span class="hud">0${i + 1}</span><p class="card-p">${c}</p></li>`).join('\n      ')}
    </ol>
    <p class="fine" data-reveal>Tsamaya rates roads and routes. It does not publish a list of neighbourhoods, and the app never labels a place for anyone other than the driver about to pass through it.</p>`,
  });

  const elsewhere = sec({
    id: 'elsewhere',
    kick: 'Elsewhere',
    title: `The other ${others.length} places`,
    inner: `
    <ul class="mlist" data-reveal>
      ${others.map(({ content: c, data: d }) => `<li><a href="${c.slug}.html"><span>${c.name}</span><span class="num">${fmt(d.zones)}<span class="sr"> rated areas</span></span></a></li>`).join('\n      ')}
    </ul>`,
  });

  return {
    slug: `${content.slug}.html`,
    title: `${name} coverage`,
    headTitle: `Lower-risk driving routes in ${name} · ${site.name}`,
    description: content.blurb,
    heroClass: 'sn page-metro',
    hud: false,
    scripts: ['js/metro.js'],
    jsonLd: [
      faqNode(content.faqs),
      breadcrumbNode([
        { name: 'Home', slug: 'index.html' },
        { name: 'Coverage', slug: 'coverage.html' },
        { name, slug: `${content.slug}.html` },
      ]),
    ],
    body: [
      pageHead({
        crumb: { href: 'coverage.html', label: `All ${nMetros} places` },
        meta: `${content.region}${M}${fmt(z)} rated areas`,
        title: `<span class="ph-pre">Lower-risk driving routes in</span> ${name}`,
        lead: content.intro,
      }),
      numbers,
      hotspots,
      driving,
      faqSec({ id: 'faq', title: `${name}, asked`, faqs: content.faqs }),
      getSec({ title: `Drive ${name} with it tonight.` }),
      elsewhere,
      `<p class="wrap back">${linkQ(`Back to all ${nMetros} places`, 'coverage.html')}${linkQ('Driving at night', NIGHT_FOR[content.region] || 'night-driving-gauteng.html')}</p>`,
    ].join('\n'),
  };
}

// Each metro's night page: its own province's where there is one, else the
// Gauteng page, whose table covers every metro (src/night.mjs).
const NIGHT_FOR = { Gauteng: 'night-driving-gauteng.html', 'Western Cape': 'night-driving-cape-town.html', 'KwaZulu-Natal': 'night-driving-durban.html' };

/* ---------------------------------------------------------------------------
 * The coverage index: the explore map, then every metro, the counts, the
 * questions and a way to help map the next one.
 * ------------------------------------------------------------------------ */
// The coverage page opens on the explore map (BUILD_PLAN section 5.1): the
// whole map interaction, with the page's h1 as its heading and its own scene.
const coverageMapSection = exploreSection({
  kick: 'Where Tsamaya works',
  h: 'h1',
  lede: `Every one of the ${fmt(stats.totals.zones)} mapped areas is rated for daytime, evening and night, and every figure here comes straight from the live database.`,
});

const coverageGrid = sec({
  id: 'metros',
  kick: 'Coverage by place',
  title: 'Pick a place',
  lead: `Each place has its own page: its figures for every part of the day, what to know on its roads, and the questions people ask about it. Figures from the live database on ${timeTag(stats.asOf)}.`,
  inner: `
    <ul class="mcards">
      ${joined.map(({ content, data }) => `<li data-reveal><a href="${content.slug}.html"><span class="hud">${content.region}${M}${fmt(data.zones)} rated areas</span><span class="mc-n">${content.name}</span><span class="mc-b">${content.blurb}</span><span class="mc-go" aria-hidden="true">View coverage</span></a></li>`).join('\n      ')}
    </ul>`,
});

const maxZ = Math.max(...joined.map((x) => x.data.zones)), half = Math.ceil(joined.length / 2);
// The bar is drawn for the eye; its column carries the same fact as text (the
// share of all rated areas), so a reader without CSS gets a value, not an empty
// "Relative size" column.
const pct = (z) => { const p = (100 * z) / stats.totals.zones; return `${p < 1 ? '&lt;1' : Math.round(p)}%`; };
const covTable = (rows, part) => `
    <table class="cov-t">
      <caption class="sr">Rated areas per place, part ${part} of 2</caption>
      <thead><tr><th scope="col">Place</th><th scope="col" class="n">Areas</th><th scope="col" class="b"><span class="sr">Share of all rated areas</span></th></tr></thead>
      <tbody>
        ${rows.map(({ content, data }) => `<tr><th scope="row"><a href="${content.slug}.html">${content.name}</a></th><td class="n">${fmt(data.zones)}</td><td class="b"><span class="sr">${pct(data.zones)}</span><i aria-hidden="true" style="--w:${(data.zones / maxZ).toFixed(3)}"></i></td></tr>`).join('\n        ')}
      </tbody>
    </table>`;
const bySize = [...joined].sort((a, b) => b.data.zones - a.data.zones);
const stell = stats.metros.find((m) => m.key === 'stellenbosch');
const coverageChart = sec({
  id: 'counts',
  kick: 'The shape of the map',
  title: 'Rated areas per place',
  lead: `Counts follow the size and density of each place, not how thoroughly it has been covered.${stell ? ` Stellenbosch has ${fmt(stell.zones)} rated areas because it is a small town, not because it is half-finished.` : ''}`,
  inner: `
    <div class="cov-tables" data-reveal>${covTable(bySize.slice(0, half), 1)}${covTable(bySize.slice(half), 2)}
    </div>`,
});

const coverageFaqs = [
  {
    q: 'What happens if I drive outside a mapped metro?',
    a: 'The app still works as a normal map and turn-by-turn navigator anywhere. The main national and regional routes carry ratings of their own. On any other road it has no risk data to apply, and it tells you that rather than implying an unmapped road has been checked and found safe.',
  },
  {
    q: 'Does a blank map mean an area is safe?',
    a: 'No. A blank area means no data. An area rated in the lowest band means it was checked and carries no routing penalty. The app shows those differently on purpose.',
  },
  {
    q: 'How often is the data updated?',
    a: 'Rated areas and roads are re-scored periodically as new crime statistics are published, and corrections from local knowledge are applied continuously. The app pulls changes automatically, so you do not need to reinstall it.',
  },
  {
    q: 'Which metro is next?',
    a: 'New places are added as time and money allow, since each one means fetching map data, scoring it against crime statistics, and running a review pass before anything goes live. Anything people chip in speeds that up.',
  },
];

const coverageTail = sec({
  id: 'next',
  cls: 'tail',
  kick: 'The next metro',
  title: 'Help us map the next one.',
  lead: 'Each new city means map data, crime scoring and a review pass before it goes live. Sponsoring one is the surest way to move it up the list.',
  inner: `<p class="more" data-reveal>${linkQ('Sponsor a metro', 'sponsor.html#sponsor')}${linkQ('Get the app', 'get-app.html')}</p>`,
});

const coveragePage = {
  slug: 'coverage.html',
  title: 'Coverage',
  headTitle: `Tsamaya coverage: rated areas in ${stats.totals.metros} places in South Africa`,
  description: `Tsamaya rates ${fmt(stats.totals.zones)} areas across ${stats.totals.metros} places in South Africa: Johannesburg, Cape Town, Durban, Pietermaritzburg, Gqeberha, East London, Port Alfred, Mthatha, Pretoria, Ekurhuleni, the West Rand, the Vaal, Stellenbosch, Paarl, Rustenburg, Pilanesberg, Brits and Hartbeespoort, Mossel Bay, George, Beaufort West, Secunda, eMalahleni and Middelburg, Bloemfontein, Welkom, Klerksdorp, Newcastle, Richards Bay and Empangeni, Polokwane, Thohoyandou and the Kruger National Park area.`,
  heroClass: 'sn page-coverage',
  jsonLd: [
    faqNode(coverageFaqs),
    breadcrumbNode([
      { name: 'Home', slug: 'index.html' },
      { name: 'Coverage', slug: 'coverage.html' },
    ]),
  ],
  hud: false, // the map carries the page's opening
  scripts: ['js/coverage.js'],
  body: [coverageMapSection, coverageGrid, coverageChart, faqSec({ id: 'faq', title: 'About coverage', faqs: coverageFaqs }), coverageTail].join('\n'),
};

export default [coveragePage, ...joined.map(metroPage)];
