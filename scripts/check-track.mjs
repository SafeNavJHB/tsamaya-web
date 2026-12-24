#!/usr/bin/env node
// check-track.mjs: runs the live-trip page's own script (src/pages/track.mjs)
// against stubbed answers, offline, and reads what a watcher would read.
//
//   npm run check:track
//
// WHY: the page used to turn every failed request into "no trip", so one lost
// request on an SOS link read "Drive over", and it never showed how old a
// position was, so a phone that had been silent for hours still read "Following
// their live location". If the map could not start, it said nothing at all.
//
// No dependencies: a small stand-in for the page, a fake clock and fake timers.
import vm from 'node:vm';
import page from '../src/pages/track.mjs';

const script = page.body.match(/<script>([\s\S]*)<\/script>/)[1];
const T0 = Date.parse('2026-12-23T18:00:00Z');
const MIN = 60000, HOUR = 60 * MIN;
const clock = (ms) => { const d = new Date(ms); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** Opens the page. opts: rows(t) answers the trip request (throw = network down,
 *  a number = an HTTP status, null = never answers); config, mapScript, webgl the same idea. */
async function open(opts) {
  let t = T0; // the real time
  const skew = opts.clockSkew || 0;
  let timers = [], id = 0;
  const calls = { trip: 0, config: 0, script: 0 };
  const maps = [];
  const els = {};
  const el = (key) => (els[key] ||= { style: {}, attrs: {}, textContent: '', hidden: false, setAttribute(k, v) { this.attrs[k] = v; }, remove() {} });
  const bus = {};
  const on = (k, f) => { (bus[k] ||= []).push(f); };
  class FakeDate extends Date {
    constructor(...a) { super(...(a.length ? a : [t + skew])); }
    static now() { return t + skew; }
  }
  const setTimer = (f, ms, every) => { timers.push({ id: ++id, at: t + ms, f, every }); return id; };
  class FakeMap {
    constructor() { if (opts.webgl === false) throw new Error('Failed to initialize WebGL.'); this.pins = new Set(); this.sources = {}; this.gone = false; maps.push(this); }
    isStyleLoaded() { return true; }
    getSource(k) { return this.sources[k]; }
    addSource(k, v) { this.sources[k] = { ...v, setData() {} }; }
    addLayer() {} fitBounds() {} easeTo() {} once() {} on() {} setStyle() {}
    remove() { this.gone = true; }
  }
  class Marker {
    constructor(o) { this.color = o.color; }
    setLngLat(p) { this.p = p; return this; }
    addTo(m) { this.m = m; m.pins.add(this); return this; }
    remove() { this.m.pins.delete(this); }
  }
  const document = {
    visibilityState: 'visible',
    documentElement: { getAttribute: () => 'dark' },
    getElementById: el,
    createElement: (tag) => ({ tag, remove() {} }),
    addEventListener: on,
    head: { appendChild(n) {
      if (n.tag !== 'script') return;
      calls.script++;
      const ok = opts.mapScript ? opts.mapScript(calls.script) : true;
      setTimer(() => (ok ? n.onload() : n.onerror()), 5);
    } },
  };
  const reply = (v) => {
    if (v === null) return new Promise(() => {});
    if (typeof v === 'number') return Promise.resolve({ ok: false, status: v, headers: { get: () => null }, json: async () => ({}) });
    return Promise.resolve({ ok: true, status: 200, headers: { get: () => new Date(t).toUTCString() }, json: async () => JSON.parse(JSON.stringify(v)) });
  };
  const fetch = async (url) => {
    if (url === '/config.json') {
      calls.config++;
      return reply(opts.config ? opts.config(calls.config) : { supabaseUrl: 'https://db.test', anonKey: 'k', mapboxToken: 'm' });
    }
    calls.trip++;
    if (opts.delay && calls.trip > 1) await new Promise((ok) => setTimer(ok, opts.delay));
    return reply(opts.rows(t - T0, calls.trip));
  };
  const sandbox = {
    URLSearchParams, location: { search: '?id=abc' }, document, window: { addEventListener: on }, fetch, Promise, Date: FakeDate, console,
    setTimeout: (f, ms) => setTimer(f, ms), clearTimeout: (i) => { timers = timers.filter((x) => x.id !== i); },
    setInterval: (f, ms) => setTimer(f, ms, ms),
    mapboxgl: { Map: FakeMap, Marker, LngLatBounds: class { extend() {} } },
  };
  vm.runInNewContext(script, sandbox);
  const settle = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); };
  const run = async (ms) => {
    const end = t + ms;
    await settle();
    for (;;) {
      const next = timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0];
      if (!next) break;
      t = next.at;
      if (next.every) next.at += next.every; else timers = timers.filter((x) => x !== next);
      next.f();
      await settle();
    }
    t = end;
  };
  await run(100);
  return {
    run, calls, maps,
    sleep: (ms) => { t += ms; for (const x of timers) x.at += ms; }, // the phone was locked: no timers ran
    fire: async (k) => { (bus[k] || []).forEach((f) => f()); await settle(); },
    get status() { return el('trip-status').textContent; },
    get state() { return el('trip-status').attrs['data-state']; },
    get age() { return el('trip-age').hidden ? '' : el('trip-age').textContent; },
    get link() { return el('trip-open').hidden ? '' : el('trip-open').href; },
    get card() { return el('arrived').style.display === 'flex' ? el('arrived-title').textContent : ''; },
    get tick() { return el('arrived-ok').style.display !== 'none'; },
    get map() { return maps.find((m) => !m.gone); },
  };
}

const iso = (ms) => new Date(ms).toISOString();
const row = (over = {}) => ({
  lng: 28.05, lat: -26.1, dest_lng: 28.2, dest_lat: -25.9, dest_name: 'Home', eta_epoch: T0 + 30 * MIN, status: 'active',
  updated_at: iso(T0 - 5000), route_geojson: { type: 'LineString', coordinates: [[28, -26.2], [28.2, -25.9]] }, arrived_at: null, kind: 'trip', ...over,
});
/** A phone that is sending: every answer is a few seconds old. */
const fresh = (dt, over) => [row({ updated_at: iso(T0 + dt - 4000), ...over })];

let bad = 0, n = 0;
const is = (name, got, want) => {
  n++;
  const ok = want instanceof RegExp ? want.test(got) : got === want;
  if (!ok) { bad++; console.error(`FAIL ${name}\n  want ${want}\n  got  ${JSON.stringify(got)}`); }
};
const not = (name, got, re) => { n++; if (re.test(got)) { bad++; console.error(`FAIL ${name}\n  must not match ${re}\n  got  ${JSON.stringify(got)}`); } };
const GOOD_NEWS = /Drive over|Arrived|No live drive|Sharing ended/;

{ // an ordinary drive
  const p = await open({ rows: (dt) => fresh(dt) });
  is('live trip', p.status, `On the way to Home · ETA ~${clock(T0 + 30 * MIN)}.`);
  is('live state', p.state, 'live');
  is('live trip says when it was updated', p.age, /^Last update \d+:\d\d, less than a minute ago\.$/);
  is('live trip has a maps link', p.link, 'https://www.google.com/maps/search/?api=1&query=-26.1,28.05');
  is('live trip draws driver and destination', p.map.pins.size, 2);
  await p.run(5 * MIN);
  is('still live after 5 minutes', p.state, 'live');
  is('one map', p.maps.length, 1);
}
{ // the ETA has passed while the phone is still sending
  const p = await open({ rows: (dt) => fresh(dt, { eta_epoch: T0 - MIN }) });
  is('no ETA in the past', p.status, 'On the way to Home.');
}
for (const kind of ['trip', 'sos']) {
  const live = kind === 'sos' ? 'Emergency. Following their live location.' : /^On the way to Home/;
  for (const [what, fail] of [['network down', () => { throw new Error('net'); }], ['HTTP 500', () => 500]]) {
    const p = await open({ rows: (dt) => (dt > 5000 && dt < 15000 ? fail() : fresh(dt, { kind })) });
    is(`${kind}, before the failure`, p.status, live);
    await p.run(11000);
    is(`${kind}, one failed poll (${what}) keeps the state`, p.status, live);
    is(`${kind}, one failed poll (${what}) says so`, p.age, /^Can't reach Tsamaya right now, trying again\. Last update/);
    await p.run(10000);
    not(`${kind}, recovers 10 s later (${what})`, p.age, /Can't reach/);
  }
  { // the watcher stays offline
    const p = await open({ rows: (dt) => { if (dt > 5000) throw new Error('net'); return fresh(dt, { kind }); } });
    await p.run(10 * MIN);
    is(`${kind}, watcher offline 10 min`, p.status, /Can't reach Tsamaya from this device\. The last position is from/);
    is(`${kind}, the age keeps counting offline`, p.age, /10 min ago\.$/);
  }
  { // the first request fails: nothing is known, so nothing is claimed
    const p = await open({ rows: (dt, i) => (i === 1 ? 503 : fresh(dt, { kind })) });
    is(`${kind}, first poll fails`, p.status, /^Can't reach Tsamaya right now\. Check your connection/);
    await p.run(10000);
    is(`${kind}, first poll fails, then works`, p.status, live);
  }
  { // a phone that went silent hours ago
    const at = T0 - 9 * HOUR - 20 * MIN;
    const p = await open({ rows: () => [row({ kind, updated_at: iso(at), eta_epoch: at + 20 * MIN })] });
    is(`${kind}, 9 hours old`, p.status, /No update since /);
    not(`${kind}, 9 hours old is not live`, p.status, /live location|ETA|On the way/);
    not(`${kind}, 9 hours old, state`, p.state, /^live$/);
    is(`${kind}, 9 hours old, age`, p.age, /, 9 h 20 min ago\.$/);
    is(`${kind}, 9 hours old keeps the last position`, p.link, /query=-26\.1,28\.05$/);
  }
  { // goes silent while being watched, then the link expires unended, then a new drive
    const p = await open({ rows: (dt) => (dt < 20 * MIN ? [row({ kind })] : dt < 2 * HOUR ? [] : fresh(dt, { kind, dest_name: 'Work' })) });
    is(`${kind}, still live at first`, p.status, live);
    await p.run(3 * MIN);
    is(`${kind}, silent for 3 min`, p.status, /No update since /);
    await p.run(20 * MIN);
    not(`${kind}, expired unended is not good news`, p.status, GOOD_NEWS);
    is(`${kind}, expired unended`, p.status, kind === 'sos' ? /^This emergency link has closed.*does not mean they are safe\.$/ : new RegExp(`^This shared drive has expired\\. We have heard nothing from their phone since ${clock(T0 - 5000)}, and nobody told us that the drive ended\\.`));
    is(`${kind}, expired unended: keeps the last position`, `${!!p.map}/${!!p.link}/${p.card}`, 'true/true/');
    is(`${kind}, expired unended: pin colour`, [...(p.map?.pins ?? [])].some((m) => m.color === (kind === 'sos' ? '#dc3c50' : '#8A94A6')), true);
    not(`${kind}, expired unended, state`, p.state, /^live$/);
    p.sleep(HOUR); await p.fire('visibilitychange'); // it stays: the answer that settled it came before this sleep
    is(`${kind}, expired unended: still kept after a sleep`, `${!!p.map}/${!!p.link}/${p.card}`, 'true/true/');
    await p.run(HOUR);
    is(`${kind}, expired unended: the next drive`, p.status, kind === 'sos' ? live : /^On the way to Work/);
  }
  { // stopped by the driver: position, destination and route come off
    const p = await open({ rows: (dt) => (dt < 5000 ? fresh(dt, { kind }) : [row({ kind, status: 'ended', updated_at: iso(T0 + 6000) })]) });
    is(`${kind}, map while live`, !!p.map, true);
    await p.run(11000);
    is(`${kind}, ended`, p.status, /^Sharing ended/);
    is(`${kind}, ended: no map`, !!p.map, false);
    is(`${kind}, ended: no link`, p.link, '');
    is(`${kind}, ended: card without a tick`, `${p.card}/${p.tick}`, 'Sharing ended/false');
  }
}
{ // opened after the driver stopped
  const p = await open({ rows: () => [row({ status: 'ended' })] });
  is('opened after ended: never a map', p.maps.length, 0);
  is('opened after ended', p.card, 'Sharing ended');
}
{ // Guardian: one link, no drive, drive 1, arrival, gone, drive 2
  const p = await open({ rows: (dt) => (dt < MIN ? [] : dt < 3 * MIN ? fresh(dt) : dt < 5 * MIN ? [row({ status: 'arrived', arrived_at: iso(T0 + 3 * MIN), updated_at: iso(T0 + 3 * MIN) })] : dt < 8 * MIN ? [] : fresh(dt, { dest_name: 'Work', route_geojson: null })) });
  is('Guardian, no drive', p.status, /^No live drive right now/);
  await p.run(59000);
  is('waiting polls every 30 s', p.calls.trip <= 3, true);
  await p.run(MIN);
  is('Guardian, drive 1', p.status, /^On the way to Home/);
  await p.run(2 * MIN);
  is('Guardian, arrived', p.status, 'Arrived at Home.');
  is('Guardian, arrived card', `${p.card}/${p.tick}`, 'Home/true');
  is('Guardian, arrived: no position', `${!!p.map}${p.link}`, 'false');
  await p.run(3 * MIN);
  is('Guardian, over', p.status, /^Drive over/);
  await p.run(3 * MIN);
  is('Guardian, drive 2', p.status, /^On the way to Work/);
  is('Guardian, drive 2: card gone', p.card, '');
  is('Guardian, drive 2: no old route', !!p.map.getSource('route'), false);
}
{ // no WebGL
  const p = await open({ webgl: false, rows: (dt) => fresh(dt, { kind: 'sos' }) });
  is('no WebGL: words', p.status, 'Emergency. Following their live location.');
  is('no WebGL: link', p.link, /query=-26\.1,28\.05$/);
  is('no WebGL: card', p.card, 'The map could not load');
  await p.fire('ts-theme');
  is('no WebGL: theme switch', p.status, 'Emergency. Following their live location.');
}
{ // the map library is blocked twice, then loads
  const p = await open({ mapScript: (i) => i > 2, rows: (dt) => fresh(dt) });
  is('map script fails: words', p.status, /^On the way to Home/);
  is('map script fails: card', p.card, 'The map could not load');
  await p.run(30000);
  is('map script retried', `${!!p.map}/${p.card}`, 'true/');
}
{ // config.json fails once; then a site without keys
  const p = await open({ config: (i) => (i === 1 ? 502 : { supabaseUrl: 'u', anonKey: 'k', mapboxToken: 'm' }), rows: (dt) => fresh(dt) });
  is('config fails', p.status, /^Can't reach Tsamaya/);
  await p.run(10000);
  is('config retried', p.status, /^On the way to Home/);
  const q = await open({ config: () => ({ supabaseUrl: '', anonKey: '', mapboxToken: '' }), rows: () => [] });
  await q.run(MIN);
  is('no keys', `${q.status}/${q.calls.trip}`, 'Live tracking is being set up. Please check back soon./0');
}
{ // a request that never answers
  const p = await open({ rows: (dt, i) => (i === 2 ? null : fresh(dt)) });
  await p.run(31000);
  is('hung request counts as failed', p.age, /^Can't reach/);
  await p.run(10000);
  not('and is retried', p.age, /Can't reach/);
}
{ // unlocked after 10 minutes, network not back yet: no live claim, and an immediate poll
  const p = await open({ rows: (dt) => { if (dt > MIN) throw new Error('net'); return fresh(dt); } });
  p.sleep(10 * MIN);
  const before = p.calls.trip;
  await p.fire('visibilitychange');
  is('polls at once on return', p.calls.trip, before + 1);
  is('stale on return', p.status, /^Can't reach Tsamaya from this device/);
}
for (const kind of ['trip', 'sos']) { // unlocked after 10 minutes: the phone was sending all along, the first answer is slow
  let slow = false, dead = false;
  const p = await open({ rows: (dt) => (slow ? null : dead ? [row({ kind })] : fresh(dt, { kind })) });
  p.sleep(10 * MIN); slow = true;
  await p.fire('visibilitychange');
  const sos = kind === 'sos' ? 'Emergency. ' : '';
  is(`${kind}, return, request open`, p.status, `${sos}Checking for the latest position. The last one is from ${clock(T0 - 4000)}.`);
  await p.run(15000);
  not(`${kind}, return, still open after 15 s`, p.status, /No update since|signal/);
  await p.run(6000);
  is(`${kind}, return, request timed out`, p.status, new RegExp(`^${sos}Can't reach Tsamaya from this device`));
  slow = false;
  await p.run(20000);
  is(`${kind}, return, answered`, p.state, kind === 'sos' ? 'sos' : 'live');
  dead = true; p.sleep(10 * MIN);
  await p.run(10000); // the timer can fire before the page hears that it is visible again
  is(`${kind}, return, the answer confirms the silence`, p.status, new RegExp(`^${sos}No update since `));
}
for (const kind of ['trip', 'sos']) for (const secs of [50, 100, 109, 115, 119, 125]) { // a short lock: the position was already 11 s old when it came
  let slow = false;
  const p = await open({ rows: (dt) => (slow ? null : [row({ kind, updated_at: iso(T0 + dt - 11000) })]) });
  p.sleep(secs * 1000); slow = true;
  await p.fire('visibilitychange');
  not(`${kind}, ${secs} s asleep`, p.status, /No update since|signal/);
  await p.run(15000);
  not(`${kind}, ${secs} s asleep, still open after 15 s`, p.status, /No update since|signal/);
}
for (const kind of ['trip', 'sos']) { // silent phone, slow answers (15 s each): the silence stays confirmed, no flicker
  const p = await open({ delay: 15000, rows: () => [row({ kind })] });
  await p.run(3 * MIN);
  for (let i = 0; i < 12; i++) { await p.run(5000); is(`${kind}, slow answers, silent phone`, p.status, /No update since /); }
}
for (const [asleep, kept] of [[25 * MIN, true], [31 * MIN, false]]) { // expired during a sleep: a stop inside 30 minutes would still have been readable
  const p = await open({ rows: (dt) => (dt < MIN ? [row()] : []) });
  p.sleep(asleep);
  await p.fire('visibilitychange');
  is(`gone after ${asleep / MIN} min asleep`, `${!!p.map}/${!!p.link}/${p.card}`, kept ? 'true/true/' : 'false/false/No longer shared');
}
for (const kind of ['trip', 'sos']) { // the timers wake before the visibility event does
  let slow = false;
  const p = await open({ rows: (dt) => (slow ? null : fresh(dt, { kind })) });
  p.sleep(10 * MIN); slow = true;
  await p.run(10000);
  is(`${kind}, a tick after sleep`, p.status, /Checking for the latest position/);
}
for (const status of ['ended', 'arrived']) { // over, and its row gone, while the watcher's phone was locked
  const p = await open({ rows: (dt) => (dt < MIN ? fresh(dt) : dt < 40 * MIN ? [row({ status })] : dt < HOUR ? [] : fresh(dt, { dest_name: 'Work' })) });
  is(`${status} during sleep: map before`, !!p.map, true);
  p.sleep(45 * MIN);
  await p.fire('visibilitychange');
  is(`${status} during sleep`, p.status, /^This drive is no longer being shared\. The last update was at \d+:\d\d\. If they share again/);
  is(`${status} during sleep: no map, no link`, `${!!p.map}/${p.link}`, 'false/');
  is(`${status} during sleep: card without a tick`, `${p.card}/${p.tick}`, 'No longer shared/false');
  await p.run(20 * MIN);
  is(`${status} during sleep: the next drive`, `${p.status.slice(0, 18)}/${!!p.map}/${p.card}`, 'On the way to Work/true/');
}
{ // an SOS link that closed while the phone was locked keeps the last position
  const p = await open({ rows: (dt) => (dt < MIN ? fresh(dt, { kind: 'sos' }) : []) });
  p.sleep(HOUR);
  await p.fire('visibilitychange');
  is('SOS gone during sleep', p.status, /^This emergency link has closed/);
  is('SOS gone during sleep: position kept', `${!!p.map}/${!!p.link}`, 'true/true');
}
for (const [what, clockSkew] of [['3 h fast', 3 * HOUR], ['3 h slow', -3 * HOUR], ['8 min slow', -8 * MIN]]) {
  const p = await open({ clockSkew, rows: (dt) => fresh(dt) });
  is(`watcher's clock ${what}: live`, p.state, 'live');
  const q = await open({ clockSkew, rows: () => [row()] });
  await q.run(3 * MIN);
  is(`watcher's clock ${what}: silent phone`, q.status, /^No update since/);
}
{ // a clock 8 min fast is settled by the second answer
  const p = await open({ clockSkew: 8 * MIN, rows: (dt) => fresh(dt) });
  await p.run(10000);
  is("watcher's clock 8 min fast: live after one poll", p.state, 'live');
}

if (bad) { console.error(`\nlive-trip page: ${bad} of ${n} checks failed`); process.exit(1); }
console.log(`live-trip page: all ${n} checks passed`);
