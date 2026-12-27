#!/usr/bin/env node
// sync-hotspots.mjs: copies the app's hijacking and smash-and-grab hotspots into
// src/data/hotspots.json, which the metro page maps and hijacking-hotspots.html draw.
//
// WHY
// Every hotspot lives in the database (since 2026-10-11): the team adds, moves,
// renames and removes them in the web admin, and phones read the list live through
// the hotspot_list() function. This reads the same function, with the public key.
// It used to copy the list bundled in the app repo, which is now only a first-install
// fallback, so the site missed every change made since. The copy is committed with
// the day it was read, and the build never needs the network.
//
// THE EDITORIAL RULE STILL HOLDS (README, src/data/metros.mjs)
// The app's hotspot names carry a locality ("..., Philippi", "near Good Hope
// informal settlement"). On the public site a hotspot is labelled by its ROAD
// only: roads and routes are public infrastructure, where people live is not.
// roadLabel() below keeps the road parts of a name and drops the place parts;
// LABELS overrides the names whose road part itself names a place. Two guards
// follow. A label that still carries a place name dropped from any other hotspot is
// refused. And a label the committed file does not already hold is refused until it
// is in LABELS: names are typed by people now, so a person reads each new or renamed
// one here once, before it is public.
//
//   npm run hotspots             (needs SUPABASE_URL + SUPABASE_ANON_KEY, the same
//                                pair `npm run stats` uses; see fetch-stats.mjs)
//   npm run hotspots -- --dry    (print, don't write)
//
// A spot the team or a driver added has no city in the database (nothing in the app
// reads it), so its metro is worked out here from where it is: the coverage outlines
// first, then the smallest service-area box. `npm run check:hotspots` tries this
// script offline against made-up answers.
//
// Run it with `npm run stats`, then commit src/data/hotspots.json.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outPath = join(root, 'src', 'data', 'hotspots.json');
const dryRun = process.argv.includes('--dry');

const URL_BASE = (process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
if (!URL_BASE || !KEY) {
  console.error('Missing credentials. Set SUPABASE_URL and SUPABASE_ANON_KEY, as for `npm run stats` (scripts/fetch-stats.mjs says how).');
  process.exit(1);
}
async function api(path, init = {}) {
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' } });
  if (!res.ok) { console.error(`  ${path}: HTTP ${res.status} ${await res.text()}\n`); process.exit(1); }
  return res.json();
}

const live = await api('rpc/hotspot_list', { method: 'POST', body: '{}' });
if (!Array.isArray(live?.rows) || !live.rows.length) {
  console.error('  hotspot_list answered with no rows. Nothing written.\n');
  process.exit(1);
}
const committed = new Map(JSON.parse(await readFile(outPath, 'utf8')).hotspots.map((h) => [h.id, h.label]));
const data = async (file) => JSON.parse(await readFile(join(root, 'src', 'data', file), 'utf8'));
const cities = new Set((await data('stats.json')).metros.map((m) => m.key));
const shapes = (await data('metro-shapes.json')).metros;
const area = ({ bbox: b }) => (b.lngMax - b.lngMin) * (b.latMax - b.latMin);
const boxes = (await data('metro-bounds.json')).metros.filter((m) => cities.has(m.key)).sort((a, b) => area(a) - area(b));
const TYPES = ['hijacking', 'smash_and_grab', 'both'];

/* ---------------------------------------------------------------------------
 * Road-only labels.
 *
 * A name is comma-separated: the first part is the road ("cnr Grayston Drive &
 * Rivonia Road"), later parts are either more road ("N1", "N17") or a place
 * ("Sandton", "Khayelitsha/Mitchells Plain"). Keep the first part, keep later
 * parts that read as road, drop the rest.
 * ------------------------------------------------------------------------ */
const ROADISH =
  /\b(road|rd|drive|street|avenue|lane|boulevard|bridge|circle|interchange|off-ramps?|on-ramps?|ramps?|highway|traffic lights?|stop sign|toll plaza|arterial)\b|\b[NMR]\d+\b/i;

// Names whose road part itself carries a place. Keyed by the app's id, so a
// renamed hotspot falls back to roadLabel() and meets the guard below.
const LABELS = {
  'seed-knights-road-bridge-near-good-hope-informal-settlement-germiston': 'Knights Road bridge',
  'seed-louis-botha-avenue-between-alexandra-and-hillbrow': 'Louis Botha Avenue',
  'seed-voortrekker-road-between-bellville-and-parow': 'Voortrekker Road',
  "seed-e-skia-mphahlele-drive-near-marabastad": "E'skia Mphahlele Drive",
  'seed-n2-hell-run-between-jakes-gerwel-and-baden-powell-interchanges-cape-town':
    'N2 between the Jakes Gerwel and Baden Powell interchanges',
  // read and approved here (the second guard below)
  'seed-cnr-palmview-drive-jg-champion-drive-phoenix': 'cnr Palmview Drive & JG Champion Drive',
  'seed-cnr-king-dinuzulu-road-cleaver-road-berea': 'cnr King Dinuzulu Road & Cleaver Road',
  'seed-hendrik-potgieter-road-furrow-road-pinehaven-intersection-mu': 'Hendrik Potgieter Road & Furrow Road',
  'seed-r28-main-reef-road-n12-four-way-stop-westonaria': 'R28 (Main Reef Road) & N12 four-way stop',
  'seed-r300-under-n1-bridges-bishop-lavis': 'R300 under the N1 bridges',
  'seed-roger-dyson-eeufees-road-traffic-lights-pretoria': 'Roger Dyason Road & Eeufees Road traffic lights',
  'seed-william-nicol-drive-off-ramp-n1-fourways': 'Winnie Mandela Drive (William Nicol) off-ramp, N1',
  // added by drivers and the team, read here on 2026-12-27: road names in full, and
  // no house number, which would point at one property
  'drv-6b70eb8e-47de-4288-8c5c-2100df46ab15': 'Bompas Road & Jan Smuts Avenue',
  'drv-ad6072bc-e3bf-48db-93ed-dc4be77ff482': 'Jan Smuts Avenue',
  'drv-de73aada-5215-4053-8e74-7646c1a0812c': 'North Way & Marlboro Drive',
  'drv-f424eb9d-c92e-4147-a458-d2b037181a43': 'Newmarket Street',
  'drv-f5feac6b-5a1a-468e-8568-5649e9d4de84': 'Witkoppen Road & Main Road',
};

function roadLabel(name) {
  const [head, ...rest] = String(name).split(/,\s*/);
  return [head, ...rest.filter((p) => ROADISH.test(p))].join(', ').trim();
}

// Every place part dropped from any name, split on "/" ("Khayelitsha/Mitchells
// Plain"), plus the words that always mean a place people live.
const dropped = new Set(['informal settlement']);
for (const h of live.rows) {
  const [, ...rest] = String(h.name).split(/,\s*/);
  for (const p of rest) if (!ROADISH.test(p)) p.split('/').forEach((w) => dropped.add(w.trim().toLowerCase()));
}
// "Pretoria" is dropped from "Fountains Circle, Pretoria" but "Pretoria Road" is
// a road, so a place word directly followed by a road word is allowed.
const leaks = (label) =>
  [...dropped].filter((w) => w && new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b(?!\\s+(main\\s+)?(road|street|drive|avenue|arterial|interchange))`, 'i').test(label));

// Even-odd over all of a metro's rings, the way the site fills them: holes are outside.
const inShape = (rings, lng, lat) => {
  let inside = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
/** The metro that holds a point, smallest first where two do, or undefined. */
const metroAt = (lng, lat) =>
  (boxes.find((m) => shapes[m.key] && inShape(shapes[m.key].rings, lng, lat))
    || boxes.find(({ bbox: b }) => lng >= b.lngMin && lng <= b.lngMax && lat >= b.latMin && lat <= b.latMax))?.key;

// The app lays any moved position over the list, so this does too.
const overrides = new Map((await api('hotspot_overrides?select=hotspot_id,lng,lat')).map((o) => [o.hotspot_id, o]));
let moved = 0;

const problems = [];
const hotspots = [];
for (const h of live.rows) {
  if (typeof h?.lng !== 'number' || typeof h?.lat !== 'number' || !TYPES.includes(h?.type)) {
    problems.push(`${h?.id}: missing coordinates or an unknown type`);
    continue;
  }
  const label = LABELS[h.id] || roadLabel(h.name);
  const bad = leaks(label);
  if (bad.length) problems.push(`${h.id}: label "${label}" still names ${bad.join(', ')}. Add a road-only label to LABELS.`);
  else if (!LABELS[h.id] && committed.get(String(h.id)) !== label) problems.push(`${h.id}: "${label}" is new here (the app's name: "${h.name}"). Check it names a road only, then add it to LABELS.`);
  let { lng, lat } = h;
  const o = overrides.get(h.id);
  if (typeof o?.lng === 'number' && typeof o?.lat === 'number' && (o.lng !== lng || o.lat !== lat)) { ({ lng, lat } = o); moved++; }
  const city = h.city || metroAt(lng, lat);
  if (!city) problems.push(`${h.id}: (${lng}, ${lat}) is in none of the site's metros`);
  else if (!cities.has(city)) problems.push(`${h.id}: is in "${city}", which has no page on the site`);
  hotspots.push({ id: String(h.id), type: h.type, city, label, lng, lat });
}
for (const id of Object.keys(LABELS)) {
  if (!hotspots.some((h) => h.id === id)) console.log(`  ~ LABELS has "${id}", which the app no longer lists`);
}
if (problems.length) {
  console.error(`\n  Refusing to write:\n  ${problems.join('\n  ')}\n`);
  process.exit(1);
}

const payload = {
  _generated: 'scripts/sync-hotspots.mjs, do not hand-edit',
  _source: 'the live list (hotspot_list), the one phones read',
  // the day it was read, in South Africa (UTC+2): the hotspot page prints it
  asOf: new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10),
  attribution: 'Compiled from public reporting (SAPS, NHPA/Arrive Alive, regional news), with spots added by our team or reported by drivers. Approximate and not a complete list.',
  hotspots,
};

const byCity = {};
for (const h of hotspots) byCity[h.city] = (byCity[h.city] || 0) + 1;
console.log(`\n  ${hotspots.length} hotspots on the live list, ${moved} at a moved position`);
for (const [c, n] of Object.entries(byCity)) console.log(`  ${c.padEnd(14)} ${n}`);
for (const [id, label] of committed) if (!hotspots.some((h) => h.id === id)) console.log(`  - no longer listed: ${label} (${id})`);

if (dryRun) {
  for (const h of hotspots) console.log(`  ${h.city.padEnd(13)} ${h.type.padEnd(15)} ${h.label}`);
  console.log('\n  --dry: not written.\n');
} else {
  await writeFile(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`\n  → wrote ${outPath}\n  Commit it so the build picks it up.\n`);
}
