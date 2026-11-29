import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderMarkdown } from '../markdown.mjs';
import { pageHead, legalText, linkQ } from '../kit.mjs';

// The Book A Flight app (flying-school bookings, made with Book A Flight's
// permission) has its own legal pages, like Short Finals and Logbook². The text
// lives in src/content/bookaflight-privacy.md. The app asks members to agree to
// this page and the terms, and links to both from More; its repo is
// ~/Projects/BookAFlight (gateway/ is the server this policy describes).
const here = dirname(fileURLToPath(import.meta.url));
const md = readFileSync(join(here, '..', 'content', 'bookaflight-privacy.md'), 'utf8');

// Drop the markdown's own leading "# ..." heading: the page header already provides the <h1>.
const { toc, html } = legalText(renderMarkdown(md.replace(/^#\s+.*\n/, '')));

const main = `
<section class="sec legal" aria-label="Book A Flight app privacy policy text">
  <div class="wrap legal-in">
    ${toc}
    <article class="prose">${html}</article>
  </div>
  <p class="wrap legal-foot">${linkQ('Book A Flight app terms of use', 'bookaflight-terms.html')}${linkQ('All flight apps', 'flight.html')}</p>
</section>`;

export default {
  slug: 'bookaflight-privacy.html',
  title: 'Book A Flight app privacy policy',
  headTitle: 'Book A Flight app privacy policy · Tsamaya',
  description:
    'How the Book A Flight app for flying schools handles your bookaflight login, bookings and notifications under POPIA: what our server keeps, for how long, and who else receives it.',
  heroClass: 'sn page-legal',
  hud: false,
  body: [
    pageHead({ crumb: { href: 'flight.html', label: 'Flight apps' }, meta: 'Legal', title: 'Book A Flight app privacy policy', lead: 'What the Book A Flight app does with your information. Your bookings stay on your school’s bookaflight site; this page lists the little our server keeps.' }),
    main,
  ].join('\n'),
};
