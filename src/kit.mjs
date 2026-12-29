// kit.mjs: the Sensor page kit for the inner pages (Phase 3). The home page's
// flow sections set the vocabulary (a small square kick, a wide headline, hairline
// rules, mono telemetry labels); these helpers write it for every other page, and
// their styles live in public/styles.css under body.sn.
//
// Pages built with the kit set heroClass 'sn page-<name>' and hud: false (the page
// header carries its own telemetry line). Copy on these pages keeps the brand
// rules: straight quotes, lower-risk language, figures from stats.json only.
import { site, baseUrl } from '../site.config.mjs';

export const M = ' · '; // the telemetry line's separator
// Where a page shows its own content date. build.mjs hashes the body with this
// slot still empty, then fills it, so showing a date cannot change the date.
export const PAGE_DATE = '<!--page-date-->';
export const ARROW = '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const COPY = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';

// An underlined text link with an arrow (the site's quiet call to action).
export const linkQ = (text, href, attrs = '') => `<a class="link-q" href="${href}"${attrs}><span>${text}</span>${ARROW}</a>`;

// Typographic quotes from another repo's copy, made straight (brand rule 4).
export const straight = (t) => String(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');

// A copy-to-clipboard button (site.js wires every .copy-btn).
export const copyBtn = (value, label) => `<button class="copy-btn" type="button" data-copy="${value}" aria-label="Copy ${label}">${COPY}</button>`;

// The page header: an optional way back, a telemetry line, the h1 and a lead.
// The h1 is not split for a reveal: it is the page's first paint.
// fig: a decorative figure beside the text on wide screens (below it on phones).
export function pageHead({ crumb, meta, title, lead, after = '', fig = '' }) {
  return `
<header class="ph${fig ? ' ph-split' : ''}" aria-labelledby="ph-h">
  <div class="wrap">
    ${crumb ? `<a class="crumb hud" href="${crumb.href}"><span aria-hidden="true">&larr;</span> ${crumb.label}</a>` : ''}
    ${meta ? `<p class="hud ph-meta">${meta}</p>` : ''}
    <h1 class="display" id="ph-h">${title}</h1>
    ${lead ? `<p class="lead ph-lead">${lead}</p>` : ''}${after}${fig ? `\n    <div class="ph-fig" aria-hidden="true">${fig}</div>` : ''}
  </div>
</header>`;
}

// A section: kick, headline and lead over its content. id names the section
// (and its heading, id-h, for aria-labelledby).
export function sec({ id, cls = '', kick, title, lead, inner = '', head = true }) {
  const hid = `${id}-h`;
  return `
<section class="sec${cls ? ' ' + cls : ''}" id="${id}"${title ? ` aria-labelledby="${hid}"` : ''}>
  <div class="wrap">${head ? `
    <header class="sec-h">
      ${kick ? `<p class="kick hud" data-reveal>${kick}</p>` : ''}
      ${title ? `<h2 class="h2" id="${hid}" data-split>${title}</h2>` : ''}
      ${lead ? `<p class="lead" data-reveal>${lead}</p>` : ''}
    </header>` : ''}${inner}
  </div>
</section>`;
}

// Questions and answers. Every answer is open in the HTML, so the page reads
// without JavaScript; site.js folds all but the one marked open.
export function faqSec({ id = 'faq', kick = 'Questions', title = 'Straight answers', faqs }) {
  return `
<section class="sec qs" id="${id}" aria-labelledby="${id}-h">
  <div class="wrap faq-in">
    <header class="sec-h">
      ${kick ? `<p class="kick hud" data-reveal>${kick}</p>` : ''}
      <h2 class="h2" id="${id}-h" data-split>${title}</h2>
    </header>
    <div class="faq-list">
      ${faqs.map((f, i) => `<div class="qa"${f.open ? ' data-open' : ''}><h3><button type="button" aria-expanded="true" aria-controls="${id}-a${i + 1}" id="${id}-b${i + 1}">${f.q}<span class="pm" aria-hidden="true"></span></button></h3><div class="qa-a" id="${id}-a${i + 1}" role="region" aria-labelledby="${id}-b${i + 1}"><p>${f.a}</p></div></div>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

// The two store panels and the privacy line (as on the home page). mark:
// data-platform on each panel, so site.js can light the one for the visitor's
// phone without moving anything.
export function storePanels({ steps = false, h = 'h3' } = {}) {
  const android = steps ? `
        <ol class="mini">
          <li>Open the Play Store link on your Android phone.</li>
          <li>Tap Install, as you would for anything else.</li>
          <li>Updates come through Google Play.</li>
        </ol>` : '';
  const iphone = steps ? `
        <ol class="mini">
          <li>Open the App Store link on your iPhone.</li>
          <li>Tap Get, as you would for anything else.</li>
          <li>Updates come through the App Store.</li>
        </ol>` : '';
  return `
    <div class="get-grid">
      <article class="gp" data-platform="android" data-reveal>
        <p class="hud">Google Play${M}Android 7.0+</p>
        <${h}>Android</${h}>
        <p>Download it from Google Play like any other app.</p>${android}
        <a class="btn btn-primary btn-lg btn-mag" href="${site.androidPlayLink}" rel="noopener">Get it on Google Play ${ARROW}</a>
      </article>
      <article class="gp" data-platform="ios" data-reveal>
        <p class="hud">App Store${M}iOS 16.4+</p>
        <${h}>iPhone</${h}>
        <p>Download it from the App Store like any other app.</p>${iphone}
        <a class="btn btn-primary btn-lg btn-mag" href="${site.appStoreLink}" rel="noopener">Get it on the App Store ${ARROW}</a>
      </article>
      <aside class="priv" data-reveal aria-label="Privacy">
        <p class="hud">Privacy</p>
        <p class="priv-b">No account. No trip history kept. No ads.</p>
        <p>Your location is used on your phone to show the map and plan routes. Route requests send bare coordinates to the map provider, never your name. There is no account, and we keep no trip history on our servers unless you choose to share a live trip.</p>
        <p>${linkQ('Privacy policy', site.legal.privacy)}</p>
      </aside>
    </div>${shareRow()}`;
}

// "Share on WhatsApp" (Jess, 2026-12-29). A plain link: wa.me opens WhatsApp with
// the message filled in and lets the visitor pick who gets it. No script, no
// tracking, and nothing leaves the page until they tap it. The link inside the
// message is always the install page, never the page they were reading, so it can
// never carry a live-trip token.
const WA_TEXT = `Have a look at Tsamaya. It is a free navigation app for South Africa that plans your drive around high-risk areas: ${baseUrl}/get-app.html`;
export const WHATSAPP_HREF = `https://wa.me/?text=${encodeURIComponent(WA_TEXT)}`;
const WA_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
export const shareRow = () => `
    <div class="wa-row" data-reveal>
      <p><b>Know someone who drives after dark?</b> Send them Tsamaya. It is free.</p>
      <a class="btn btn-secondary btn-lg wa-btn" href="${WHATSAPP_HREF}" target="_blank" rel="noopener">${WA_ICON} Share on WhatsApp</a>
    </div>`;

// The closing "get the app" section most pages end on.
export function getSec({ id = 'get', kick = 'Get the app', title = 'Free on Android and iPhone.', lead = '' } = {}) {
  return sec({ id, cls: 'get', kick, title, lead, inner: storePanels() });
}

// A legal page's text (rendered from src/content/*.md): each h2 gets an id, and
// a contents list links to them. Returns { toc, html }.
export function legalText(html) {
  const used = new Set(), items = [];
  // (a table that scrolls sideways is a region the keyboard can reach)
  let tn = 0;
  const out = html.replace(/<div class="table-scroll">/g, () => `<div class="table-scroll" tabindex="0" role="region" aria-label="Table ${++tn}, scrolls sideways">`).replace(/<h2>([\s\S]*?)<\/h2>/g, (m, inner) => {
    const text = inner.replace(/<[^>]+>/g, '');
    let id = text.toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'part';
    while (used.has(id)) id += '-2';
    used.add(id);
    items.push(`<li><a href="#${id}">${inner}</a></li>`);
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { toc: `<nav class="toc" aria-label="Contents" data-lenis-prevent><p class="hud">Contents</p><ol>${items.join('')}</ol></nav>`, html: out };
}
