#!/usr/bin/env node
// check-hotspots.mjs: runs `npm run hotspots -- --dry` offline against made-up
// answers from the database, and reads what it would write or refuse.
//
//   npm run check:hotspots
//
// WHY: a spot added since the live list began has no city in the database, and the
// script refused the whole list because of it, so the public count could not be
// refreshed. No dependencies, no network, and nothing is written.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./sync-hotspots.mjs', import.meta.url));
const seed = JSON.parse(readFileSync(new URL('../src/data/hotspots.json', import.meta.url), 'utf8')).hotspots;
// The committed list, as the database would send it (the label stands in for the name).
const base = seed.map((h) => ({ ...h, name: h.label }));
// An added spot. It borrows an id from LABELS, because a new id is refused until a
// person has read its label, and that guard is not what is tested here.
const borrowed = base.find((h) => h.id === 'seed-louis-botha-avenue-between-alexandra-and-hillbrow');
if (!borrowed) throw new Error('check-hotspots: the borrowed id has left hotspots.json, pick another one that LABELS holds');
const others = base.filter((h) => h !== borrowed);
const added = (over) => ({ ...borrowed, city: null, ...over });

function run(rows, overrides = []) {
  const stub = `globalThis.fetch = async (u) => ({ ok: true, json: async () => String(u).includes('hotspot_list') ? ${JSON.stringify({ rows })} : ${JSON.stringify(overrides)} });`;
  const r = spawnSync(process.execPath, ['--import', `data:text/javascript,${encodeURIComponent(stub)}`, script, '--dry'], {
    encoding: 'utf8', env: { PATH: process.env.PATH, SUPABASE_URL: 'https://db.test', SUPABASE_ANON_KEY: 'k' },
  });
  return { code: r.status, out: r.stdout + r.stderr, metro: (r.stdout.match(/^ {2}(\S+)\s+\S+\s+Louis Botha Avenue$/m) || [])[1] };
}

let bad = 0, n = 0;
const is = (name, got, want) => { n++; if (want instanceof RegExp ? !want.test(got) : got !== want) { bad++; console.error(`FAIL ${name}\n  want ${want}\n  got  ${got}`); } };

is('the committed list passes', run(base).code, 0);
for (const [where, lng, lat, want] of [
  ['central Johannesburg', 28.0436, -26.2041, 'johannesburg'],
  ['OR Tambo, inside the boxes of two metros', 28.2314, -26.1337, 'ekurhuleni'],
  ['Stellenbosch, inside three boxes', 18.86, -33.935, 'stellenbosch'],
  ['central Cape Town', 18.4241, -33.9249, 'cape_town'],
  ['central Durban', 31.0218, -29.8587, 'durban'],
]) {
  const r = run([...others, added({ lng, lat })]);
  is(`no city, ${where}: exit code`, r.code, 0);
  is(`no city, ${where}`, r.metro, want);
}
{ // moved since it was added: the metro follows the position that is published
  const r = run([...others, added({ lng: 28.0436, lat: -26.2041 })], [{ hotspot_id: borrowed.id, lng: 31.0218, lat: -29.8587 }]);
  is('no city, moved', `${r.code}/${r.metro}`, '0/durban');
}
{
  const r = run([...others, added({ lng: 24.7, lat: -28.74 })]);
  is('no city, in no metro: refused', `${r.code} ${r.out}`, /^1 [\s\S]*is in none of the site's metros/);
}
is('a city the site has no page for: refused', run([...others, added({ city: 'atlantis' })]).out, /is in "atlantis", which has no page on the site/);
is('a new name is still refused until a person reads it', run([...base, added({ id: 'drv-1', name: 'Some New Road, Somewhere' })]).out, /drv-1: "Some New Road" is new here/);

if (bad) { console.error(`\nhotspot sync: ${bad} of ${n} checks failed`); process.exit(1); }
console.log(`hotspot sync: all ${n} checks passed`);
